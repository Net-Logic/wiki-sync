const LITERAL = /^[ \t]*\$this->version\s*=\s*'([0-9][^']*)'/m
// Modules that compute their version with getVersionFromMD() take it from the first release heading of ChangeLog.md
const FROM_CHANGELOG = /^[ \t]*\$this->version\s*=\s*\$this->getVersionFromMD\(\)/m
const CHANGELOG_HEADING = /^##[ \t]+\[?v?([0-9][0-9A-Za-z.+-]*)\]?/m

export function readModuleVersion(descriptorSource, changelogSource = null) {
  const match = descriptorSource.match(LITERAL)
  if (match) {
    return match[1]
  }
  if (FROM_CHANGELOG.test(descriptorSource)) {
    const heading = changelogSource?.match(CHANGELOG_HEADING)
    if (!heading) {
      throw new Error('Module version not found: the descriptor calls getVersionFromMD() and ChangeLog.md has no "## x.y.z" heading')
    }
    return heading[1]
  }
  throw new Error('Module version not found in the descriptor ($this->version = \'x.y.z\')')
}
