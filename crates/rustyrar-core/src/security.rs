use std::fs;
use std::path::{Component, Path, PathBuf};

use crate::model::OverwritePolicy;
use crate::RustyRarError;

/// Sanitize an untrusted archive entry path and resolve it safely inside `dest_root`.
///
/// Enforces strict Zip-Slip protection:
/// - Rejects NUL bytes, drive prefixes (`C:\`), UNC prefixes (`\\host\share`), root `/`, and `..`.
/// - Normalizes Windows and POSIX separators (`\` -> `/`).
/// - Rejects Windows reserved device names (`CON`, `NUL`, `COM1`, etc.).
/// - Ensures every existing parent directory along the resolved path does not escape
///   `dest_root` via symlinks/junctions.
pub fn sanitize_extract_path(dest_root: &Path, raw_entry_path: &str) -> Result<PathBuf, RustyRarError> {
    let rel = normalize_archive_entry_path(raw_entry_path)?;
    if rel.is_empty() {
        return Err(RustyRarError::UnsafePath {
            entry: raw_entry_path.to_owned(),
            reason: "empty entry path".to_owned(),
        });
    }

    let mut out = dest_root.to_path_buf();
    for segment in rel.split('/') {
        if is_windows_reserved_name(segment) {
            return Err(RustyRarError::UnsafePath {
                entry: raw_entry_path.to_owned(),
                reason: format!("reserved Windows device name '{segment}'"),
            });
        }
        out.push(segment);
    }

    verify_contained_path(dest_root, &out, raw_entry_path)?;
    Ok(out)
}

/// Normalize an archive entry path into clean forward-slash relative segments.
/// Rejects path traversal (`..`), absolute paths, drive letters, and NUL bytes.
pub fn normalize_archive_entry_path(raw: &str) -> Result<String, RustyRarError> {
    if raw.contains('\0') {
        return Err(RustyRarError::UnsafePath {
            entry: raw.to_owned(),
            reason: "contains NUL byte".to_owned(),
        });
    }

    let slash_norm = raw.replace('\\', "/");
    let trimmed = slash_norm.trim_end_matches('/');

    // Reject explicit Windows drive prefixes like "C:" or UNC "//server/share" even on Linux hosts.
    if slash_norm.starts_with('/')
        || slash_norm.starts_with("//")
        || (slash_norm.as_bytes().get(1) == Some(&b':')
            && slash_norm
                .as_bytes()
                .first()
                .is_some_and(u8::is_ascii_alphabetic))
    {
        return Err(RustyRarError::UnsafePath {
            entry: raw.to_owned(),
            reason: "absolute or drive-qualified path is forbidden".to_owned(),
        });
    }

    let mut clean_parts: Vec<&str> = Vec::new();
    for comp in Path::new(trimmed).components() {
        match comp {
            Component::Normal(seg) => {
                let s = seg.to_str().ok_or_else(|| RustyRarError::UnsafePath {
                    entry: raw.to_owned(),
                    reason: "non-UTF-8 path segment".to_owned(),
                })?;
                if s == ".." {
                    return Err(RustyRarError::UnsafePath {
                        entry: raw.to_owned(),
                        reason: "parent directory traversal ('..') is forbidden".to_owned(),
                    });
                }
                if !s.is_empty() && s != "." {
                    clean_parts.push(s);
                }
            }
            Component::CurDir => {}
            Component::ParentDir => {
                return Err(RustyRarError::UnsafePath {
                    entry: raw.to_owned(),
                    reason: "parent directory traversal ('..') is forbidden".to_owned(),
                });
            }
            Component::RootDir | Component::Prefix(_) => {
                return Err(RustyRarError::UnsafePath {
                    entry: raw.to_owned(),
                    reason: "root or prefix component is forbidden".to_owned(),
                });
            }
        }
    }

    // Double-check split segments directly in case platform Path::components treated backslashes differently.
    for raw_seg in trimmed.split('/') {
        if raw_seg == ".." {
            return Err(RustyRarError::UnsafePath {
                entry: raw.to_owned(),
                reason: "parent directory traversal ('..') is forbidden".to_owned(),
            });
        }
    }

    Ok(clean_parts.join("/"))
}

/// Verify that `target` does not escape `dest_root` through an existing symlink/junction.
pub fn verify_contained_path(
    dest_root: &Path,
    target: &Path,
    raw_entry_path: &str,
) -> Result<(), RustyRarError> {
    fs::create_dir_all(dest_root)?;
    let canon_root = fs::canonicalize(dest_root)?;

    // Walk up until we find the deepest existing ancestor of `target`, and verify it sits inside `canon_root`.
    let mut probe = target.to_path_buf();
    while !probe.exists() {
        if !probe.pop() {
            break;
        }
    }

    if probe.exists() {
        let canon_existing = fs::canonicalize(&probe)?;
        if !canon_existing.starts_with(&canon_root) {
            return Err(RustyRarError::UnsafePath {
                entry: raw_entry_path.to_owned(),
                reason: format!(
                    "resolved ancestor '{}' escapes target root '{}'",
                    canon_existing.display(),
                    canon_root.display()
                ),
            });
        }
    }

    // Also forbid overwriting an existing symlink at the exact destination path.
    if let Ok(meta) = fs::symlink_metadata(target) {
        if meta.file_type().is_symlink() {
            return Err(RustyRarError::UnsafePath {
                entry: raw_entry_path.to_owned(),
                reason: "destination path is a symbolic link".to_owned(),
            });
        }
    }

    Ok(())
}

/// Resolve destination file conflict according to `OverwritePolicy`.
/// Returns `Ok(None)` when the entry should be skipped.
pub fn resolve_output_conflict(
    path: &Path,
    policy: OverwritePolicy,
) -> Result<Option<PathBuf>, RustyRarError> {
    if !path.exists() || policy == OverwritePolicy::Overwrite {
        return Ok(Some(path.to_path_buf()));
    }
    match policy {
        OverwritePolicy::Overwrite => Ok(Some(path.to_path_buf())),
        OverwritePolicy::Skip => Ok(None),
        OverwritePolicy::Fail => Err(RustyRarError::AlreadyExists(path.display().to_string())),
        OverwritePolicy::Rename => {
            let parent = path.parent().unwrap_or_else(|| Path::new(""));
            let stem = path
                .file_stem()
                .and_then(|s| s.to_str())
                .unwrap_or("file");
            let ext = path.extension().and_then(|e| e.to_str());
            for n in 1u32..=10_000 {
                let candidate_name = match ext {
                    Some(e) if !e.is_empty() => format!("{stem} ({n}).{e}"),
                    _ => format!("{stem} ({n})"),
                };
                let candidate = parent.join(candidate_name);
                if !candidate.exists() {
                    return Ok(Some(candidate));
                }
            }
            Err(RustyRarError::AlreadyExists(path.display().to_string()))
        }
    }
}

/// Guard against extreme decompression ratios or absurd uncompressed totals (Zip Bomb).
pub fn check_zip_bomb(uncompressed_bytes: u64, compressed_bytes: u64) -> Result<(), RustyRarError> {
    const MAX_UNCOMPRESSED_BYTES: u64 = 100 * 1024 * 1024 * 1024; // 100 GiB
    const RATIO_CHECK_MIN_BYTES: u64 = 1024 * 1024 * 1024; // 1 GiB
    const MAX_SAFE_RATIO: u64 = 200;

    if uncompressed_bytes > MAX_UNCOMPRESSED_BYTES {
        return Err(RustyRarError::ZipBomb {
            expanded_bytes: uncompressed_bytes,
            compressed_bytes,
            reason: "uncompressed total exceeds 100 GiB safety limit".to_owned(),
        });
    }
    if uncompressed_bytes > RATIO_CHECK_MIN_BYTES && compressed_bytes > 0 {
        let ratio = uncompressed_bytes / compressed_bytes;
        if ratio > MAX_SAFE_RATIO {
            return Err(RustyRarError::ZipBomb {
                expanded_bytes: uncompressed_bytes,
                compressed_bytes,
                reason: format!("compression ratio {ratio}:1 exceeds 200:1 safety limit"),
            });
        }
    }
    Ok(())
}

fn is_windows_reserved_name(segment: &str) -> bool {
    let stem = segment.split('.').next().unwrap_or(segment);
    let upper = stem.to_ascii_uppercase();
    matches!(
        upper.as_str(),
        "CON"
            | "PRN"
            | "AUX"
            | "NUL"
            | "COM1"
            | "COM2"
            | "COM3"
            | "COM4"
            | "COM5"
            | "COM6"
            | "COM7"
            | "COM8"
            | "COM9"
            | "LPT1"
            | "LPT2"
            | "LPT3"
            | "LPT4"
            | "LPT5"
            | "LPT6"
            | "LPT7"
            | "LPT8"
            | "LPT9"
    )
}

#[cfg(test)]
mod tests {
    use super::*;
    use tempfile::TempDir;

    #[test]
    fn rejects_zip_slip_variants() {
        let dir = TempDir::new().unwrap();
        let bad_cases = [
            "../evil.txt",
            "a/../../evil.txt",
            "..\\..\\Windows\\System32\\cmd.exe",
            "/etc/passwd",
            "C:\\Users\\victim\\bad.txt",
            "D:relative_drive.txt",
            "//server/share/file.txt",
            "dir/CON.txt",
            "nul",
            "foo\0bar.txt",
        ];
        for bad in bad_cases {
            let res = sanitize_extract_path(dir.path(), bad);
            assert!(res.is_err(), "expected Zip-Slip rejection for '{bad}'");
        }
    }

    #[test]
    fn accepts_safe_nested_paths() {
        let dir = TempDir::new().unwrap();
        let ok = sanitize_extract_path(dir.path(), "./crates/core/src/lib.rs").unwrap();
        assert!(ok.starts_with(dir.path()));
        assert!(ok.ends_with(Path::new("crates").join("core").join("src").join("lib.rs")));

        let win_sep = sanitize_extract_path(dir.path(), "docs\\readme.md").unwrap();
        assert!(win_sep.ends_with(Path::new("docs").join("readme.md")));
    }

    #[test]
    fn resolve_output_conflict_handles_all_policies() {
        let dir = TempDir::new().unwrap();
        let file = dir.path().join("sample.txt");
        fs::write(&file, b"existing").unwrap();

        assert_eq!(
            resolve_output_conflict(&file, OverwritePolicy::Overwrite).unwrap(),
            Some(file.clone())
        );
        assert_eq!(
            resolve_output_conflict(&file, OverwritePolicy::Skip).unwrap(),
            None
        );
        assert!(resolve_output_conflict(&file, OverwritePolicy::Fail).is_err());

        let renamed = resolve_output_conflict(&file, OverwritePolicy::Rename)
            .unwrap()
            .unwrap();
        assert!(renamed.ends_with("sample (1).txt"));
    }

    #[test]
    fn zip_bomb_guard_blocks_extreme_expansion() {
        assert!(check_zip_bomb(50 * 1024 * 1024, 100_000).is_ok());
        assert!(check_zip_bomb(2 * 1024 * 1024 * 1024, 1024 * 1024).is_err());
        assert!(check_zip_bomb(120 * 1024 * 1024 * 1024, 10 * 1024 * 1024 * 1024).is_err());
    }
}
