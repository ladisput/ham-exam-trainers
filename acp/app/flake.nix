{
  description = "Red Loom: skills courses and practice exams";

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
        default = redloom;

        redloom = pkgs.buildGoModule {
          pname = "redloom";
          version = self.shortRev or "dirty";
          src = ./.;
          vendorHash = "sha256-p34bz5CJ9r7XZ1yByiLCCa7XrpGIuCMFOB773+w4Rzc=";
          env.CGO_ENABLED = "0";
          ldflags = [
            "-s"
            "-w"
          ];
          meta.mainProgram = "redloom";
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
