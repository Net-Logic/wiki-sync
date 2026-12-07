import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readModuleVersion } from '../src/version.mjs'

test('reads the version of the descriptor', () => {
  assert.equal(readModuleVersion("\t\t$this->version = '2.0.4';\n"), '2.0.4')
})

test('ignores a commented version line', () => {
  assert.equal(readModuleVersion("\t\t// $this->version = '1.0';\n\t\t$this->version = '2.1';\n"), '2.1')
})

test('throws when there is no version', () => {
  assert.throws(() => readModuleVersion("$this->version = 'dolibarr';\n"), /Module version not found/)
})

const FROM_MD = '\t\t$this->version = $this->getVersionFromMD();\n'

test('reads the first version of ChangeLog.md when the descriptor calls getVersionFromMD', () => {
  const changelog = '# CHANGELOG NETLOGISTICS\n\n## 1.3.8\n- **[FIX]** x\n\n## 1.3.7\n- y\n'
  assert.equal(readModuleVersion(FROM_MD, changelog), '1.3.8')
})

test('skips an unreleased heading of ChangeLog.md', () => {
  assert.equal(readModuleVersion(FROM_MD, '## Unreleased\n- a\n\n## [2.1.0] - 2026-01-01\n- b\n'), '2.1.0')
})

test('throws when the descriptor calls getVersionFromMD without a ChangeLog.md version', () => {
  assert.throws(() => readModuleVersion(FROM_MD, null), /ChangeLog\.md/)
  assert.throws(() => readModuleVersion(FROM_MD, '# CHANGELOG\n'), /ChangeLog\.md/)
})

test('a literal version wins over ChangeLog.md', () => {
  assert.equal(readModuleVersion("\t\t$this->version = '2.0.4';\n", '## 9.9.9\n'), '2.0.4')
})
