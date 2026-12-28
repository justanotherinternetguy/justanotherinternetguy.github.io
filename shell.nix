{ pkgs ? import <nixpkgs> { } }:

pkgs.mkShell {
  # npm comes bundled with node. Astro 7.5 needs node >= 22.23.4.
  packages = [ pkgs.nodejs_24 ];
}
