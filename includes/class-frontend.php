<?php
defined( 'ABSPATH' ) || exit;

class Schema_Frontend {

	public function __construct() {
		add_action( 'wp_head', array( $this, 'output_schemas' ), 1 );
	}

	public function output_schemas() {
		$schemas = array();

		$global = get_option( 'schema_markup_global_items', array() );
		if ( is_array( $global ) ) {
			$schemas = array_merge( $schemas, $global );
		}

		if ( is_singular() ) {
			$page_schemas = get_post_meta( get_the_ID(), '_schema_markup_items', true );
			if ( is_array( $page_schemas ) ) {
				$schemas = array_merge( $schemas, $page_schemas );
			}
		}

		foreach ( $schemas as $schema ) {
			if ( empty( $schema['enabled'] ) ) {
				continue;
			}

			$json_string = isset( $schema['json'] ) ? $schema['json'] : '';
			$decoded     = json_decode( $json_string );

			if ( null === $decoded ) {
				continue;
			}

			echo '<script type="application/ld+json">' . "\n";
			echo wp_json_encode( $decoded, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE );
			echo "\n</script>\n";
		}
	}
}
