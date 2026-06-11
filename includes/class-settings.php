<?php
defined( 'ABSPATH' ) || exit;

class Schema_Settings {

	public function __construct() {
		add_action( 'admin_init', array( $this, 'register' ) );
		add_action( 'admin_post_schema_markup_save_global', array( $this, 'handle_save' ) );
	}

	public function register() {
		register_setting( 'schema_markup_global', 'schema_markup_global_items', array(
			'sanitize_callback' => array( $this, 'sanitize_schemas' ),
			'default'           => array(),
		) );
	}

	public function render() {
		if ( ! current_user_can( 'manage_options' ) ) {
			return;
		}
		$schemas = get_option( 'schema_markup_global_items', array() );
		if ( ! is_array( $schemas ) ) {
			$schemas = array();
		}
		include SCHEMA_MARKUP_DIR . 'templates/settings-page.php';
	}

	public function handle_save() {
		if ( ! current_user_can( 'manage_options' ) ) {
			wp_die( esc_html__( 'Unauthorized', 'schema-markup' ) );
		}

		check_admin_referer( 'schema_markup_global_save', 'schema_markup_global_nonce' );

		$raw_schemas = isset( $_POST['schema_markup_items'] ) ? $_POST['schema_markup_items'] : array();
		$clean       = $this->sanitize_schemas( $raw_schemas );
		update_option( 'schema_markup_global_items', $clean );

		wp_safe_redirect( add_query_arg(
			array( 'page' => 'schema-markup', 'updated' => '1' ),
			admin_url( 'options-general.php' )
		) );
		exit;
	}

	public function sanitize_schemas( $raw ) {
		if ( ! is_array( $raw ) ) {
			return array();
		}

		$clean = array();
		foreach ( $raw as $item ) {
			if ( ! is_array( $item ) ) {
				continue;
			}

			$json_string = isset( $item['json'] ) ? wp_unslash( $item['json'] ) : '';

			if ( null === json_decode( $json_string ) ) {
				continue;
			}

			$clean[] = array(
				'id'      => isset( $item['id'] ) ? sanitize_text_field( $item['id'] ) : uniqid( 'schema_' ),
				'type'    => isset( $item['type'] ) ? sanitize_text_field( $item['type'] ) : 'Custom',
				'label'   => isset( $item['label'] ) ? sanitize_text_field( $item['label'] ) : '',
				'json'    => $json_string,
				'enabled' => ! empty( $item['enabled'] ),
			);
		}

		return $clean;
	}
}
