<?php
defined( 'ABSPATH' ) || exit;

class Schema_Plugin {

	private static $instance = null;

	public static function get_instance() {
		if ( null === self::$instance ) {
			self::$instance = new self();
		}
		return self::$instance;
	}

	private function __construct() {
		add_action( 'init', array( $this, 'init' ) );
	}

	public function init() {
		new Schema_Admin();
		new Schema_Frontend();
	}
}
