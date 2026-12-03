<?php
/**
 * Plugin Name: AI Tutor Pakistan - Portal Copy (private)
 * Description: Serves the private static copy of the AI Tutor Pakistan portals at /portal-copy/, only to logged-in users who have the "view_atp_portal" capability (administrators by default).
 * Version: 1.0.0
 * Requires at least: 5.8
 * Requires PHP: 7.4
 * Author: AI Tutor Pakistan
 * License: Proprietary (private)
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'ATP_PC_DIR', plugin_dir_path( __FILE__ ) );
define( 'ATP_PC_CAP', 'view_atp_portal' );
define( 'ATP_PC_OPT', 'atp_pc_site_dir' );

/** URL slug: /portal-copy/ by default. Change with add_filter( 'atp_pc_slug', fn() => 'my-slug' ); then re-save Permalinks. */
function atp_pc_slug() {
	$slug = sanitize_title( apply_filters( 'atp_pc_slug', 'portal-copy' ) );
	return $slug ? $slug : 'portal-copy';
}

/** The folder holding the copy. On activation "site" is renamed to a random name so the files cannot be guessed on servers that ignore .htaccess (Nginx). */
function atp_pc_site_dir() {
	$name = get_option( ATP_PC_OPT );
	if ( $name && preg_match( '/^site-[A-Za-z0-9]{32}$/', $name ) && is_dir( ATP_PC_DIR . $name ) ) {
		return ATP_PC_DIR . $name;
	}
	return is_dir( ATP_PC_DIR . 'site' ) ? ATP_PC_DIR . 'site' : '';
}

function atp_pc_rewrite() {
	add_rewrite_rule( '^' . preg_quote( atp_pc_slug(), '/' ) . '(/.*)?$', 'index.php?atp_pc=1&atp_pc_path=$matches[1]', 'top' );
}
add_action( 'init', 'atp_pc_rewrite' );

add_filter( 'query_vars', function ( $v ) {
	$v[] = 'atp_pc';
	$v[] = 'atp_pc_path';
	return $v;
} );

register_activation_hook( __FILE__, function () {
	// hide the files behind a random folder name
	if ( is_dir( ATP_PC_DIR . 'site' ) ) {
		$name = 'site-' . wp_generate_password( 32, false, false );
		if ( @rename( ATP_PC_DIR . 'site', ATP_PC_DIR . $name ) ) {
			update_option( ATP_PC_OPT, $name, false );
		}
	}
	$admin = get_role( 'administrator' );
	if ( $admin ) {
		$admin->add_cap( ATP_PC_CAP );
	}
	atp_pc_rewrite();
	flush_rewrite_rules();
} );

register_deactivation_hook( __FILE__, function () {
	flush_rewrite_rules();
} );

/** MIME types that may be served. Anything else (php, htaccess, etc.) is refused. */
function atp_pc_mime( $ext ) {
	$m = array(
		'html' => 'text/html; charset=UTF-8',
		'css'  => 'text/css; charset=UTF-8',
		'js'   => 'application/javascript; charset=UTF-8',
		'json' => 'application/json; charset=UTF-8',
		'png'  => 'image/png',
		'jpg'  => 'image/jpeg',
		'jpeg' => 'image/jpeg',
		'gif'  => 'image/gif',
		'webp' => 'image/webp',
		'svg'  => 'image/svg+xml',
		'ico'  => 'image/x-icon',
		'woff' => 'font/woff',
		'woff2'=> 'font/woff2',
		'ttf'  => 'font/ttf',
		'pdf'  => 'application/pdf',
		'txt'  => 'text/plain; charset=UTF-8',
	);
	return isset( $m[ $ext ] ) ? $m[ $ext ] : '';
}

function atp_pc_fail( $code, $msg ) {
	status_header( $code );
	nocache_headers();
	header( 'Content-Type: text/plain; charset=UTF-8' );
	header( 'X-Robots-Tag: noindex, nofollow' );
	echo esc_html( $msg );
	exit;
}

add_action( 'parse_request', function ( $wp ) {
	if ( empty( $wp->query_vars['atp_pc'] ) ) {
		return;
	}

	// 1. who may see it: logged in + capability
	if ( ! is_user_logged_in() ) {
		auth_redirect(); // sends to wp-login.php and back here
		exit;
	}
	if ( ! current_user_can( ATP_PC_CAP ) ) {
		atp_pc_fail( 403, 'You do not have access to this page.' );
	}

	$root = atp_pc_site_dir();
	if ( ! $root ) {
		atp_pc_fail( 500, 'Portal copy files are missing. Re-install the plugin.' );
	}
	$root = realpath( $root );

	// 2. which file: clean the path and keep it inside the copy folder
	$path = isset( $wp->query_vars['atp_pc_path'] ) ? (string) $wp->query_vars['atp_pc_path'] : '';
	$path = rawurldecode( $path );
	if ( '' === $path ) {
		// /portal-copy -> /portal-copy/ so relative links work
		wp_safe_redirect( home_url( '/' . atp_pc_slug() . '/' ), 301 );
		exit;
	}
	if ( false !== strpos( $path, "\0" ) || false !== strpos( $path, '\\' ) || preg_match( '#(^|/)\.#', $path ) ) {
		atp_pc_fail( 404, 'Not found.' );
	}
	if ( '/' === substr( $path, -1 ) ) {
		$path .= 'index.html';
	}
	$file = realpath( $root . $path );
	if ( ! $file || 0 !== strpos( $file, $root . DIRECTORY_SEPARATOR ) || ! is_file( $file ) ) {
		atp_pc_fail( 404, 'Not found.' );
	}
	$ext  = strtolower( pathinfo( $file, PATHINFO_EXTENSION ) );
	$mime = atp_pc_mime( $ext );
	if ( ! $mime ) {
		atp_pc_fail( 404, 'Not found.' );
	}

	// 3. send it with safe headers
	status_header( 200 );
	header( 'Content-Type: ' . $mime );
	header( 'Content-Length: ' . filesize( $file ) );
	header( 'X-Content-Type-Options: nosniff' );
	header( 'X-Frame-Options: SAMEORIGIN' );
	header( "Content-Security-Policy: frame-ancestors 'self'; object-src 'none'; base-uri 'self'" );
	header( 'Referrer-Policy: same-origin' );
	header( 'X-Robots-Tag: noindex, nofollow, noarchive' );
	if ( 'svg' === $ext ) {
		header( "Content-Security-Policy: script-src 'none'; frame-ancestors 'self'" );
	}
	if ( in_array( $ext, array( 'html', 'json' ), true ) ) {
		header( 'Cache-Control: private, no-store, max-age=0' );
	} else {
		header( 'Cache-Control: private, max-age=86400' );
	}
	if ( function_exists( 'ob_get_level' ) ) {
		while ( ob_get_level() ) {
			ob_end_clean();
		}
	}
	readfile( $file );
	exit;
}, 0 );

// keep search engines out
add_filter( 'robots_txt', function ( $out ) {
	return $out . "\nDisallow: /" . atp_pc_slug() . "/\n";
}, 10, 1 );

// "Open portal copy" link on the Plugins screen
add_filter( 'plugin_action_links_' . plugin_basename( __FILE__ ), function ( $links ) {
	$links[] = '<a href="' . esc_url( home_url( '/' . atp_pc_slug() . '/' ) ) . '">Open portal copy</a>';
	return $links;
} );
