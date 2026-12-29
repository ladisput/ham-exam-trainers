_: {
  id = "75220ee8-48ae-4976-947d-46a1ae2b4ebe";

  name = "Ham Trainers";
  description = "Ham radio courses and practice exams";
  icon = ./icon.svg;
  language = "go";
  license = "LicenseRef-ACP-Internal-Platform-1.0";
  maintainers = [ "bionicredneck316" ];

  source.repository = "ham-trainers";
  package = "ham-trainers";

  # Progress stays on each person's device, so there's nothing to sign in to or store
  database.engine = "none";

  assets = {
    package = "static";
    # Everything but the pages and service workers, which the app sends with their own policy
    paths = {
      "/extra/apple-touch-icon.png" = "revalidate";
      "/extra/courses/" = "revalidate";
      "/extra/families/" = "revalidate";
      "/extra/fig/" = "revalidate";
      "/extra/hooks.json" = "revalidate";
      "/extra/icon-192.png" = "revalidate";
      "/extra/icon-512.png" = "revalidate";
      "/extra/pool.json" = "revalidate";
      "/extra/references/" = "revalidate";
      "/fonts/" = "revalidate";
      "/general/apple-touch-icon.png" = "revalidate";
      "/general/courses/" = "revalidate";
      "/general/families/" = "revalidate";
      "/general/fig/" = "revalidate";
      "/general/hooks.json" = "revalidate";
      "/general/icon-192.png" = "revalidate";
      "/general/icon-512.png" = "revalidate";
      "/general/pool.json" = "revalidate";
      "/general/references/" = "revalidate";
      "/technician/apple-touch-icon.png" = "revalidate";
      "/technician/courses/" = "revalidate";
      "/technician/families/" = "revalidate";
      "/technician/fig/" = "revalidate";
      "/technician/hooks.json" = "revalidate";
      "/technician/icon-192.png" = "revalidate";
      "/technician/icon-512.png" = "revalidate";
      "/technician/pool.json" = "revalidate";
      "/technician/references/" = "revalidate";
    };
  };

  service.command = [ "bin/ham-trainers" ];
}
