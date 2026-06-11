<?php
defined( 'ABSPATH' ) || exit;

class Schema_Admin {

	private $meta_box;
	private $settings;

	public function __construct() {
		$this->meta_box = new Schema_Meta_Box();
		$this->settings = new Schema_Settings();

		add_action( 'add_meta_boxes', array( $this, 'register_meta_boxes' ) );
		add_action( 'admin_menu', array( $this, 'register_settings_page' ) );
		add_action( 'admin_enqueue_scripts', array( $this, 'enqueue_assets' ) );
	}

	public function register_meta_boxes() {
		$post_types = array_merge( array( 'post', 'page' ), $this->get_public_cpts() );
		foreach ( $post_types as $post_type ) {
			add_meta_box(
				'schema_markup',
				__( 'Schema Markup (JSON-LD)', 'schema-markup' ),
				array( $this->meta_box, 'render' ),
				$post_type,
				'normal',
				'high'
			);
		}
	}

	public function register_settings_page() {
		add_options_page(
			__( 'Schema Markup', 'schema-markup' ),
			__( 'Schema Markup', 'schema-markup' ),
			'manage_options',
			'schema-markup',
			array( $this->settings, 'render' )
		);
	}

	public function enqueue_assets( $hook ) {
		$is_post_screen     = in_array( $hook, array( 'post.php', 'post-new.php' ), true );
		$is_settings_screen = ( 'settings_page_schema-markup' === $hook );

		if ( ! $is_post_screen && ! $is_settings_screen ) {
			return;
		}

		wp_enqueue_style(
			'schema-markup-admin',
			SCHEMA_MARKUP_URL . 'admin/css/schema-admin.css',
			array(),
			SCHEMA_MARKUP_VERSION
		);

		wp_enqueue_script(
			'schema-markup-admin',
			SCHEMA_MARKUP_URL . 'admin/js/schema-admin.js',
			array( 'jquery' ),
			SCHEMA_MARKUP_VERSION,
			true
		);
	}

	private function get_public_cpts() {
		$args = array(
			'public'   => true,
			'_builtin' => false,
		);
		$cpts = get_post_types( $args, 'names' );
		return array_values( $cpts );
	}
}
