import { expect, test } from "@jest/globals";
import validateLockfilePackageEntries from "../../../../../../src/checks/general/E-0.1.0.1.1/validate/lockfile/package-entries.mjs";
test("skips the root entry and accepts valid dependency entries", () => {
  expect(
    validateLockfilePackageEntries({
      "": {},
      "node_modules/alpha": {
        version: "1.0.0",
        dependencies: {
          beta: "1.0.0",
        },
      },
      "node_modules/beta": {
        version: "1.0.0",
      },
    }),
  ).toBeNull();
});
test("reports invalid entry shapes and dependency reference errors", () => {
  const errors = validateLockfilePackageEntries({
    "node_modules/bad": null,
    "node_modules/no-version": {},
    "node_modules/invalid": {
      version: "1",
      optionalDependencies: [],
      peerDependencies: {
        absent: "1",
      },
    },
  });
  expect(errors).toContain("node_modules/bad must be an object");
  expect(errors).toContain("node_modules/no-version must contain a package version");
  expect(errors).toContain("has invalid optionalDependencies");
  expect(errors).toContain("references missing dependency absent");
});

test("applies ancestor overrides through hoisted dependencies without leaking to other paths", () => {
  const packages = {
    "": { devDependencies: { harness: "1", other: "1" } },
    "node_modules/harness": { version: "1.0.0", dependencies: { runner: "1" } },
    "node_modules/runner": { version: "1.0.0", dependencies: { glob: "^10" } },
    "node_modules/other": { version: "1.0.0", dependencies: { glob: "^14" } },
    "node_modules/glob": { version: "14.0.9" },
  };
  const overrides = { harness: { glob: "14.0.9" } };
  expect(validateLockfilePackageEntries(packages, overrides)).toBeNull();
  packages["node_modules/other"].dependencies.glob = "^10";
  expect(validateLockfilePackageEntries(packages, overrides)).toContain(
    "node_modules/other dependency glob does not satisfy its range.",
  );
  packages["node_modules/other"].dependencies = { runner: "1" };
  expect(validateLockfilePackageEntries(packages, overrides)).toContain(
    "node_modules/runner dependency glob does not satisfy its range.",
  );
});

test("rejects a locked version that violates a scoped override object", () => {
  const packages = {
    "": { dependencies: { foo: "1" } },
    "node_modules/foo": { version: "1.0.0", dependencies: { bar: "^1" } },
    "node_modules/bar": { version: "1.0.0" },
  };
  expect(validateLockfilePackageEntries(packages, { foo: { bar: { ".": "2.0.0" } } })).toContain(
    "node_modules/bar version does not satisfy root override 2.0.0.",
  );
});

test("applies nested override objects only along their dependency paths", () => {
  const packages = {
    "": { dependencies: { foo: "1", other: "1" } },
    "node_modules/foo": { version: "1.0.0", dependencies: { bar: "1" } },
    "node_modules/bar": { version: "1.0.0", dependencies: { baz: "^1" } },
    "node_modules/baz": { version: "1.0.0" },
    "node_modules/other": { version: "1.0.0", dependencies: { baz: "^1" } },
  };
  const overrides = { foo: { bar: { baz: "2.0.0" } } };
  expect(validateLockfilePackageEntries(packages, overrides)).toContain(
    "node_modules/baz version does not satisfy root override 2.0.0.",
  );
  packages["node_modules/baz"].version = "2.0.0";
  expect(validateLockfilePackageEntries(packages, overrides)).toContain(
    "node_modules/other dependency baz does not satisfy its range.",
  );
});
