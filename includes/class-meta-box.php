<?php
defined( 'ABSPATH' ) || exit;

class Schema_Meta_Box {

	public function __construct() {
		add_action( 'save_post', array( $this, 'save' ) );
	}

	public function render( $post ) {
		$schemas = get_post_meta( $post->ID, '_schema_markup_items', true );
		if ( ! is_array( $schemas ) ) {
			$schemas = array();
		}
		include SCHEMA_MARKUP_DIR . 'templates/meta-box.php';
	}

	public function save( $post_id ) {
		if ( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE ) {
			return;
		}

		if ( ! isset( $_POST['schema_markup_nonce'] ) ) {
			return;
		}

		if ( ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST['schema_markup_nonce'] ) ), 'schema_markup_save' ) ) {
			return;
		}

		if ( ! current_user_can( 'edit_post', $post_id ) ) {
			return;
		}

		$raw_schemas = isset( $_POST['schema_markup_items'] ) ? $_POST['schema_markup_items'] : array();
		$clean       = $this->sanitize_schemas( $raw_schemas );

		update_post_meta( $post_id, '_schema_markup_items', $clean );
	}

	private function sanitize_schemas( $raw ) {
		if ( ! is_array( $raw ) ) {
			return array();
		}

		$clean = array();
		foreach ( $raw as $item ) {
			if ( ! is_array( $item ) ) {
				continue;
			}

			$json_string = isset( $item['json'] ) ? wp_unslash( $item['json'] ) : '';

			// Only keep entries with valid JSON.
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
