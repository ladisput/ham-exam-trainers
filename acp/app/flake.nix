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
          vendorHash = "sha256-eZYQJCX4OXLHyWWPDXZ6VdTZ/YOnoNtgnTxEwoBrfqg=";
          env.CGO_ENABLED = "0";
          ldflags = [
            "-s"
            "-w"
          ];
          meta.mainProgram = "ham-trainers";
        };

        # Lesson files, pictures and fonts, which the platform's nginx serves itself. The pages stay
        # with the app, because each needs its own Content Security Policy
        static =
          pkgs.runCommand "ham-trainers-static"
            {
              nativeBuildInputs = [
                pkgs.brotli
                pkgs.gzip
              ];
            }
            ''
              cp -r ${./site} $out
              chmod -R u+w $out
              find $out \( -name '*.html' -o -name 'sw.js' -o -name '*.webmanifest' \) -delete
              find $out -type f \( -name '*.json' -o -name '*.css' -o -name '*.txt' \) \
                -exec gzip -9 -n -k {} + -exec brotli -q 11 -k {} +
            '';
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
