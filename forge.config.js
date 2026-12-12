import fs from "node:fs";
import path from "node:path";
import { FusesPlugin } from "@electron-forge/plugin-fuses";
import { FuseV1Options, FuseVersion } from "@electron/fuses";

const PACKAGED_PATHS = [
  "/.vite",
  "/package.json",
  "/node_modules/better-sqlite3/package.json",
  "/node_modules/better-sqlite3/LICENSE",
  "/node_modules/better-sqlite3/lib",
  "/node_modules/better-sqlite3/prebuilds",
];

const PACKAGED_PARENT_DIRS = ["/node_modules", "/node_modules/better-sqlite3"];

function isPackaged(file) {
  if (PACKAGED_PARENT_DIRS.includes(file)) return true;
  return PACKAGED_PATHS.some((p) => file === p || file.startsWith(`${p}/`));
}

function removeOtherPrebuilds(buildPath, platform, arch) {
  const dir = path.join(buildPath, "node_modules", "better-sqlite3", "prebuilds");
  const keep = `${platform}-${arch}.node`;

  if (!fs.existsSync(path.join(dir, keep))) {
    throw new Error(`better-sqlite3 has no prebuilt binary for ${platform}-${arch}`);
  }

  for (const name of fs.readdirSync(dir)) {
    if (name !== keep) fs.rmSync(path.join(dir, name));
  }
}

export default {
  packagerConfig: {
    asar: true,
    prune: true,
    extraResource: ["drizzle"],
    ignore: (file) => Boolean(file) && !isPackaged(file),
    icon: "icon",
  },

  rebuildConfig: { onlyModules: [] },

  hooks: {
    packageAfterPrune: async (_config, buildPath, _electronVersion, platform, arch) => {
      removeOtherPrebuilds(buildPath, platform, arch);
    },
  },
  makers: [
    {
      name: "@electron-forge/maker-squirrel",
      config: {},
    },
    {
      name: "@electron-forge/maker-zip",
      platforms: ["darwin"],
    },
    {
      name: "@electron-forge/maker-deb",
      config: {},
    },
    {
      name: "@electron-forge/maker-rpm",
      config: {},
    },
    // {
    //   name: '@electron-forge/maker-dmg',
    //   config: {
    //     format: 'ULFO'
    //   }
    // }
  ],
  // Repo phải khớp với REPOSITORY trong src/services/updater.js.
  publishers: [
    {
      name: "@electron-forge/publisher-github",
      config: {
        repository: { owner: "Toan-Nguyen-Project", name: "private_garage" },
        draft: true,
        prerelease: false,
      },
    },
  ],
  plugins: [
    {
      name: "@electron-forge/plugin-vite",
      config: {
        // `build` can specify multiple entry builds, which can be Main process, Preload scripts, Worker process, etc.
        // If you are familiar with Vite configuration, it will look really familiar.
        build: [
          {
            // `entry` is just an alias for `build.lib.entry` in the corresponding file of `config`.
            entry: "src/main.js",
            config: "vite.main.config.mjs",
            target: "main",
          },
          {
            entry: "src/preload.js",
            config: "vite.preload.config.mjs",
            target: "preload",
          },
        ],
        renderer: [
          {
            name: "main_window",
            config: "vite.renderer.config.mjs",
          },
        ],
      },
    },
    // Fuses are used to enable/disable various Electron functionality
    // at package time, before code signing the application
    new FusesPlugin({
      version: FuseVersion.V1,
      [FuseV1Options.RunAsNode]: false,
      [FuseV1Options.EnableCookieEncryption]: true,
      [FuseV1Options.EnableNodeOptionsEnvironmentVariable]: false,
      [FuseV1Options.EnableNodeCliInspectArguments]: false,
      [FuseV1Options.EnableEmbeddedAsarIntegrityValidation]: true,
      [FuseV1Options.OnlyLoadAppFromAsar]: true,
    }),
  ],
};
