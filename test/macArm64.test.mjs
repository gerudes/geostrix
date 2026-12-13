import test from "node:test";
import path from "node:path";
import assert from "node:assert/strict";
import paths from "../electron/platformPaths.js";

test("Mac uses the embedded engine even under a volume with spaces", () => {
  const resourcesPath = "/Volumes/Поле 1/GeoStrix.app/Contents/Resources";
  const engine = path.join(resourcesPath, "python-sidecar", "geostrix-sidecar", "geostrix-sidecar");
  const options = { platform: "darwin", packaged: true, resourcesPath, override: "/tmp/other" };
  assert.deepEqual(paths.frozenSidecarPath({ ...options, exists: p => p === engine }), { path: engine, use: true });
  assert.equal(paths.frozenSidecarPath(options).use, false);
});

test("Mac lists home and mounted volumes, tolerating denied access", () => {
  const opts = { platform: "darwin", home: "/Users/test", exists: () => true };
  assert.deepEqual(paths.driveRoots({ ...opts, readdir: p => {
    assert.equal(p, "/Volumes");
    return [".hidden", "Поле 1"];
  } }), [opts.home, "/", "/Volumes/Поле 1"]);
  assert.deepEqual(paths.driveRoots({ ...opts, readdir: () => { throw Error("denied"); } }), [opts.home, "/"]);
});

test("Mac bridge runs inside the app without a separate Node install", () => {
  const execPath = "/Applications/GeoStrix.app/Contents/MacOS/GeoStrix";
  assert.deepEqual(paths.mcpConfigEntry({ platform: "darwin", packaged: true, execPath }),
    { command: execPath, args: ["--mcp-bridge"], env: {}, copy: [] });
});
