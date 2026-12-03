<?php
// Removes the plugin's option and capability. The plugin folder (with the copy) is deleted by WordPress.
if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}
delete_option( 'atp_pc_site_dir' );
foreach ( wp_roles()->role_objects as $role ) {
	$role->remove_cap( 'view_atp_portal' );
}
flush_rewrite_rules();
