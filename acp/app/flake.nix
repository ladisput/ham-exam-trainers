{
  description = "Ham Trainers: courses and practice exams for the US amateur radio licenses";

  inputs.nixpkgs.url = "github:nixos/nixpkgs/nixpkgs-unstable";

  outputs =
    { nixpkgs, self, ... }:
    let
      inherit (nixpkgs) lib;
      eachSystem =
        build:
        lib.genAttrs [
          "aarch64-darwin"
          "aarch64-linux"
          "x86_64-linux"
        ] (system: build nixpkgs.legacyPackages.${system});
    in
    {
      packages = eachSystem (pkgs: rec {
        default = ham-trainers;

        ham-trainers = pkgs.buildGoModule {
          pname = "ham-trainers";
          version = self.shortRev or "dirty";
          src = ./.;
          vendorHash = "sha256-p34bz5CJ9r7XZ1yByiLCCa7XrpGIuCMFOB773+w4Rzc=";
          env.CGO_ENABLED = "0";
          ldflags = [
            "-s"
            "-w"
          ];
          meta.mainProgram = "ham-trainers";
        };
      });

      checks = eachSystem (pkgs: self.packages.${pkgs.stdenv.hostPlatform.system});

      devShells = eachSystem (pkgs: {
        default = pkgs.mkShell {
          packages = [
            pkgs.go
            pkgs.govulncheck
          ];
        };
      });

      formatter = eachSystem (pkgs: pkgs.nixfmt);
    };
}
