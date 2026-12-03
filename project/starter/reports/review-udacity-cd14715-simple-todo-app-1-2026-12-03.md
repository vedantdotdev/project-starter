# 🔍 Code Review Report

## Summary

| Metric | Value |
|--------|-------|
| **Overall Score** | 82/100 |
| **Files Reviewed** | 1 |
| **Critical Issues** | 0 |
| **High Priority Tests** | 0 |
| **Refactoring Opportunities** | 0 |

## 🎯 Top Recommendations

1. ⚠️ **test-coverage**: Missing test coverage detected
   - Files: fixtures/clean-code.ts

## 📁 File Details

### 📄 `fixtures/clean-code.ts`

**Quality Score:** 82/100 | **Coverage:** ~40%

#### Issues (5)
  - Line 25: `medium` Email validation regex is too permissive and doesn't follow RFC 5322 standard. Current pattern /^[^\s@]+@[^\s@]+\.[^\s@]+$/ allows invalid emails like 'a@b.c' and doesn't validate domain properly.
  - Line 72: `medium` ID generation using Math.random() is not cryptographically secure and may have collisions under high concurrency. The pattern relies on timestamp + random string which is not guaranteed to be unique.
  - Line 42: `low` Input validation for 'email' field is duplicated - email is checked for existence at line 45, then validated at line 50. This could be optimized.

  *...and 2 more*

#### Test Gaps (1)
  - `primary functions` (high priority)


#### Refactoring Opportunities (1)
  - **extract-function**: Extract duplicate code into shared functions


---

*Generated at 2026-12-03T06:33:54.725Z • Duration: 11754ms*
