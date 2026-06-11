<?php
/**
 * Plugin Name: Schema Markup
 * Plugin URI:  https://github.com/dmalik-hub/schema-markup-plugin
 * Description: Add JSON-LD structured data (schema.org) to individual pages and posts, with a global site-wide option.
 * Version:     1.0.0
 * Author:      Danial Malik
 * License:     GPL-2.0-or-later
 * License URI: https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain: schema-markup
 */

defined( 'ABSPATH' ) || exit;

define( 'SCHEMA_MARKUP_VERSION', '1.0.0' );
define( 'SCHEMA_MARKUP_DIR', plugin_dir_path( __FILE__ ) );
define( 'SCHEMA_MARKUP_URL', plugin_dir_url( __FILE__ ) );

require_once SCHEMA_MARKUP_DIR . 'includes/class-schema-plugin.php';
require_once SCHEMA_MARKUP_DIR . 'includes/class-admin.php';
require_once SCHEMA_MARKUP_DIR . 'includes/class-meta-box.php';
require_once SCHEMA_MARKUP_DIR . 'includes/class-settings.php';
require_once SCHEMA_MARKUP_DIR . 'includes/class-frontend.php';

add_action( 'plugins_loaded', array( 'Schema_Plugin', 'get_instance' ) );
