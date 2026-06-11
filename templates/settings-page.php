<?php
defined( 'ABSPATH' ) || exit;
?>
<div class="wrap">
	<h1><?php esc_html_e( 'Schema Markup — Global Schemas', 'schema-markup' ); ?></h1>
	<p class="description"><?php esc_html_e( 'Schemas added here are output on every page of your site (e.g. Organization, WebSite).', 'schema-markup' ); ?></p>

	<?php if ( isset( $_GET['updated'] ) && '1' === $_GET['updated'] ) : ?>
		<div class="notice notice-success is-dismissible">
			<p><?php esc_html_e( 'Global schemas saved.', 'schema-markup' ); ?></p>
		</div>
	<?php endif; ?>

	<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" id="schema-markup-settings-form">
		<input type="hidden" name="action" value="schema_markup_save_global">
		<?php wp_nonce_field( 'schema_markup_global_save', 'schema_markup_global_nonce' ); ?>

		<div id="schema-markup-wrap" class="schema-markup-wrap">
			<div id="schema-markup-list" class="schema-list">
				<?php if ( empty( $schemas ) ) : ?>
					<p class="schema-no-items"><?php esc_html_e( 'No global schemas yet. Click "Add Schema" to get started.', 'schema-markup' ); ?></p>
				<?php endif; ?>
			</div>

			<button type="button" id="schema-add-btn" class="button button-secondary">
				<?php esc_html_e( '+ Add Schema', 'schema-markup' ); ?>
			</button>
		</div>

		<p class="submit">
			<?php submit_button( __( 'Save Global Schemas', 'schema-markup' ), 'primary', 'submit', false ); ?>
		</p>
	</form>
</div>

<script id="schema-row-template" type="text/html">
	<div class="schema-row" data-index="{{INDEX}}">
		<div class="schema-row-header">
			<span class="schema-row-title">
				<strong><?php esc_html_e( 'Schema', 'schema-markup' ); ?> #<span class="schema-index-label">{{DISPLAY_INDEX}}</span></strong>
				&mdash; <span class="schema-type-label">Custom</span>
			</span>
			<div class="schema-row-controls">
				<label class="schema-enabled-label">
					<input type="checkbox" name="schema_markup_items[{{INDEX}}][enabled]" value="1" checked>
					<?php esc_html_e( 'Enabled', 'schema-markup' ); ?>
				</label>
				<button type="button" class="button button-link-delete schema-remove-btn"><?php esc_html_e( 'Remove', 'schema-markup' ); ?></button>
			</div>
		</div>

		<div class="schema-row-body">
			<input type="hidden" name="schema_markup_items[{{INDEX}}][id]" value="{{ID}}">

			<div class="schema-field-row">
				<label><?php esc_html_e( 'Label', 'schema-markup' ); ?></label>
				<input type="text" name="schema_markup_items[{{INDEX}}][label]" value="" placeholder="<?php esc_attr_e( 'Optional label for this schema', 'schema-markup' ); ?>" class="widefat schema-label-input">
			</div>

			<div class="schema-field-row">
				<label><?php esc_html_e( 'Schema Type', 'schema-markup' ); ?></label>
				<select name="schema_markup_items[{{INDEX}}][type]" class="schema-type-select">
					<option value="Custom"><?php esc_html_e( 'Custom (raw JSON)', 'schema-markup' ); ?></option>
					<option value="Article">Article</option>
					<option value="Product">Product</option>
					<option value="FAQ">FAQ</option>
					<option value="BreadcrumbList">BreadcrumbList</option>
					<option value="Organization">Organization</option>
					<option value="WebSite">WebSite</option>
					<option value="LocalBusiness">LocalBusiness</option>
				</select>
			</div>

			<div class="schema-structured-form" style="display:none;">
			</div>

			<div class="schema-field-row schema-json-toggle-row">
				<button type="button" class="button schema-toggle-json-btn"><?php esc_html_e( 'Show Structured Form', 'schema-markup' ); ?></button>
				<button type="button" class="button button-primary schema-generate-btn" style="display:none;"><?php esc_html_e( 'Generate JSON from Fields', 'schema-markup' ); ?></button>
			</div>

			<div class="schema-field-row">
				<label><?php esc_html_e( 'JSON-LD', 'schema-markup' ); ?></label>
				<textarea name="schema_markup_items[{{INDEX}}][json]" rows="8" class="widefat code schema-json-textarea" placeholder='{"@context":"https://schema.org","@type":"Thing",...}'></textarea>
				<p class="schema-json-error description" style="display:none; color:#d63638;"></p>
			</div>
		</div>
	</div>
</script>

<script>
	window.schemaMarkupData = window.schemaMarkupData || {};
	window.schemaMarkupData.schemas = <?php echo wp_json_encode( array_values( $schemas ) ); ?>;
	window.schemaMarkupData.context = 'settings';
</script>
