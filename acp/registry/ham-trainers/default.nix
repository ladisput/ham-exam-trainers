{ app, lib, ... }:
{
  id = "75220ee8-48ae-4976-947d-46a1ae2b4ebe";

  name = "Ham Trainers";
  description = "Ham radio courses and practice exams";
  icon = ./icon.svg;
  language = "go";
  license = "LicenseRef-ACP-Internal-Platform-1.0";
  maintainers = [ "bionicredneck316" ];

  source.repository = "ham-trainers";
  package = "ham-trainers";

  # Progress stays on each person's device, so there's nothing to store
  database.engine = "none";

  # Any member can sign in. No `assets`, because nginx would serve those files without a sign-in
  oidc.enable = true;

  # Nobody can see anyone else's data: the app has none
  scope = {
    cadreOnly = false;
    tenancy = "chapter";
  };

  secrets = {
    ACP_OIDC_CLIENT_SECRET.platform = "oidc-client-secret";
    SESSION_KEY.generate.bytes = 64;
  };

  service = {
    command = [ "bin/ham-trainers" ];

    environment = {
      ACP_OIDC_CLIENT_ID = app.oidc.clientId;
      ACP_OIDC_ISSUER = app.oidc.issuer;
      ACP_OIDC_REDIRECT_URI = app.oidc.redirectUri;
      ACP_OIDC_SCOPES = lib.concatStringsSep " " app.oidc.scopes;
    };
  };
}
