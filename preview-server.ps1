# Builds the static site and serves it on the local network at port 4000, rebuilding on changes.
# Stop it with Ctrl+C or by closing this window. Nothing is published online.
$env:Path = "C:\Ruby33-x64\bin;" + $env:Path
Set-Location (Split-Path -Parent $MyInvocation.MyCommand.Path)
bundle exec jekyll serve --host 0.0.0.0 --port 4000 --force_polling
