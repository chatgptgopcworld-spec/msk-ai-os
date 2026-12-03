=== AI Tutor Pakistan - Portal Copy (private) ===

Serves the private static copy of the AI Tutor Pakistan portals (admin, teacher, student,
board student, parent) inside a WordPress site at:  https://YOUR-SITE/portal-copy/

The copy contains REAL school data. It is shown only to logged-in WordPress users who have
the "view_atp_portal" capability. Administrators get it on activation. Everyone else is sent
to the WordPress login page (or gets "403" if logged in without the capability).

== Install ==
1. WordPress admin > Plugins > Add New > Upload Plugin > choose this zip > Install > Activate.
   If the upload is refused (file too large), unzip it and upload the folder
   "atp-portal-copy" to wp-content/plugins/ with FTP / File Manager, then Activate.
2. Open https://YOUR-SITE/portal-copy/  (or Plugins screen > "Open portal copy").
3. If you get a WordPress 404, go to Settings > Permalinks and press "Save Changes" once.

== Give access to another person ==
Create a WordPress user for them, then give their role the capability "view_atp_portal"
(e.g. with the "User Role Editor" plugin). Do not give it to Subscriber/Customer roles on a
public site.

== Security ==
- Login + capability check on every file; nothing is public.
- Files sit in a randomly named folder (renamed on activation), plus an .htaccess that refuses
  direct access on Apache/LiteSpeed. On Nginx add:   location ~ /atp-portal-copy/site- { deny all; }
- Only safe file types are served (html, css, js, json, images, fonts, pdf); path tricks
  (../, encoded slashes, dot-files) are refused.
- Headers: nosniff, SAMEORIGIN frames, noindex, private/no-store caching; robots.txt disallows it.
- The copy is static: forms save in the visitor's browser only (localStorage) and never reach
  the live aitutorpk.com server. Logout links are disabled inside the copy.
- Use HTTPS on the WordPress site.
- Caching plugins / CDN: exclude /portal-copy/ from page caching (it is per-user private).

== Change the URL ==
Add to a small mu-plugin or theme functions.php:
  add_filter( 'atp_pc_slug', function () { return 'my-portal'; } );
then Settings > Permalinks > Save Changes.

== Remove ==
Deactivate and Delete the plugin. The copy files, the option and the capability are removed.
