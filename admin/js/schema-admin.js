/* global schemaMarkupData, jQuery */
(function ($) {
	'use strict';

	var rowIndex = 0;

	// ─── Structured field definitions per schema type ───────────────────────────

	var SCHEMA_FIELDS = {
		Article: [
			{ key: 'headline',      label: 'Headline',        type: 'text' },
			{ key: 'description',   label: 'Description',     type: 'text' },
			{ key: 'authorName',    label: 'Author Name',     type: 'text' },
			{ key: 'datePublished', label: 'Date Published',  type: 'date' },
			{ key: 'dateModified',  label: 'Date Modified',   type: 'date' },
			{ key: 'image',         label: 'Image URL',       type: 'url'  },
		],
		Product: [
			{ key: 'name',          label: 'Product Name',    type: 'text'   },
			{ key: 'description',   label: 'Description',     type: 'text'   },
			{ key: 'brand',         label: 'Brand',           type: 'text'   },
			{ key: 'price',         label: 'Price',           type: 'number' },
			{ key: 'priceCurrency', label: 'Currency (e.g. USD)', type: 'text' },
			{ key: 'availability',  label: 'Availability',    type: 'select',
				options: ['InStock', 'OutOfStock', 'PreOrder', 'Discontinued'] },
		],
		Organization: [
			{ key: 'name',        label: 'Organization Name', type: 'text' },
			{ key: 'url',         label: 'Website URL',       type: 'url'  },
			{ key: 'logo',        label: 'Logo URL',          type: 'url'  },
			{ key: 'description', label: 'Description',       type: 'text' },
			{ key: 'telephone',   label: 'Telephone',         type: 'text' },
		],
		WebSite: [
			{ key: 'name',         label: 'Site Name',                   type: 'text' },
			{ key: 'url',          label: 'Site URL',                    type: 'url'  },
			{ key: 'searchTarget', label: 'Search URL (e.g. https://example.com/?s={search_term_string})', type: 'url' },
		],
		LocalBusiness: [
			{ key: 'name',          label: 'Business Name',  type: 'text' },
			{ key: 'streetAddress', label: 'Street Address', type: 'text' },
			{ key: 'city',          label: 'City',           type: 'text' },
			{ key: 'state',         label: 'State / Region', type: 'text' },
			{ key: 'postalCode',    label: 'Postal Code',    type: 'text' },
			{ key: 'telephone',     label: 'Telephone',      type: 'text' },
			{ key: 'openingHours',  label: 'Opening Hours (e.g. Mo-Fr 09:00-17:00)', type: 'text' },
		],
	};

	// Repeatable schemas: FAQ and BreadcrumbList use special rendering.

	// ─── JSON generators ────────────────────────────────────────────────────────

	var JSON_GENERATORS = {
		Article: function (row) {
			var f = getFields(row);
			var obj = {
				'@context': 'https://schema.org',
				'@type': 'Article',
				headline: f.headline || '',
				description: f.description || '',
				author: { '@type': 'Person', name: f.authorName || '' },
				image: f.image || undefined,
			};
			if (f.datePublished) obj.datePublished = f.datePublished;
			if (f.dateModified)  obj.dateModified  = f.dateModified;
			return obj;
		},
		Product: function (row) {
			var f = getFields(row);
			var obj = {
				'@context': 'https://schema.org',
				'@type': 'Product',
				name: f.name || '',
				description: f.description || '',
				brand: { '@type': 'Brand', name: f.brand || '' },
				offers: {
					'@type': 'Offer',
					price: f.price || '',
					priceCurrency: f.priceCurrency || 'USD',
					availability: 'https://schema.org/' + (f.availability || 'InStock'),
				},
			};
			return obj;
		},
		Organization: function (row) {
			var f = getFields(row);
			var obj = {
				'@context': 'https://schema.org',
				'@type': 'Organization',
				name: f.name || '',
				url: f.url || '',
				logo: f.logo || undefined,
				description: f.description || undefined,
				telephone: f.telephone || undefined,
			};
			return obj;
		},
		WebSite: function (row) {
			var f = getFields(row);
			var obj = {
				'@context': 'https://schema.org',
				'@type': 'WebSite',
				name: f.name || '',
				url: f.url || '',
			};
			if (f.searchTarget) {
				obj.potentialAction = {
					'@type': 'SearchAction',
					target: { '@type': 'EntryPoint', urlTemplate: f.searchTarget },
					'query-input': 'required name=search_term_string',
				};
			}
			return obj;
		},
		LocalBusiness: function (row) {
			var f = getFields(row);
			var obj = {
				'@context': 'https://schema.org',
				'@type': 'LocalBusiness',
				name: f.name || '',
				address: {
					'@type': 'PostalAddress',
					streetAddress: f.streetAddress || '',
					addressLocality: f.city || '',
					addressRegion: f.state || '',
					postalCode: f.postalCode || '',
				},
				telephone: f.telephone || undefined,
				openingHours: f.openingHours || undefined,
			};
			return obj;
		},
		FAQ: function (row) {
			var pairs = [];
			row.find('.schema-repeatable-item').each(function () {
				var q = $(this).find('.faq-question').val();
				var a = $(this).find('.faq-answer').val();
				if (q || a) {
					pairs.push({
						'@type': 'Question',
						name: q || '',
						acceptedAnswer: { '@type': 'Answer', text: a || '' },
					});
				}
			});
			return {
				'@context': 'https://schema.org',
				'@type': 'FAQPage',
				mainEntity: pairs,
			};
		},
		BreadcrumbList: function (row) {
			var items = [];
			row.find('.schema-repeatable-item').each(function (i) {
				var name = $(this).find('.bc-name').val();
				var url  = $(this).find('.bc-url').val();
				if (name || url) {
					items.push({
						'@type': 'ListItem',
						position: i + 1,
						name: name || '',
						item: url || '',
					});
				}
			});
			return {
				'@context': 'https://schema.org',
				'@type': 'BreadcrumbList',
				itemListElement: items,
			};
		},
	};

	// ─── Helpers ────────────────────────────────────────────────────────────────

	function getFields(row) {
		var result = {};
		row.find('.sf-field [data-key]').each(function () {
			result[$(this).data('key')] = $(this).val();
		});
		return result;
	}

	function cleanObj(obj) {
		// Remove undefined values for cleaner output.
		return JSON.parse(JSON.stringify(obj, function (k, v) {
			return v === undefined ? undefined : v;
		}));
	}

	function uniqueId() {
		return 'schema_' + Date.now() + '_' + Math.floor(Math.random() * 10000);
	}

	// ─── Structured form builders ────────────────────────────────────────────────

	function buildStructuredForm(type, idx, data) {
		data = data || {};
		var $form = $('<div class="schema-structured-form" style="display:none;"></div>');

		if (type === 'FAQ') {
			$form.append(buildRepeatableSection(idx, 'FAQ', data.pairs || []));
			return $form;
		}

		if (type === 'BreadcrumbList') {
			$form.append(buildRepeatableSection(idx, 'BreadcrumbList', data.items || []));
			return $form;
		}

		var fields = SCHEMA_FIELDS[type];
		if (!fields) return $form;

		fields.forEach(function (field) {
			var $div = $('<div class="sf-field"></div>');
			var $label = $('<label></label>').text(field.label);
			var $input;

			if (field.type === 'select') {
				$input = $('<select></select>').attr('data-key', field.key);
				field.options.forEach(function (opt) {
					var $opt = $('<option></option>').val(opt).text(opt);
					if (data[field.key] === opt) $opt.prop('selected', true);
					$input.append($opt);
				});
			} else {
				$input = $('<input>').attr({
					type: field.type,
					'data-key': field.key,
					value: data[field.key] || '',
					class: 'widefat',
				});
			}

			$div.append($label).append($input);
			$form.append($div);
		});

		return $form;
	}

	function buildRepeatableSection(idx, type, existingItems) {
		var isFaq = (type === 'FAQ');
		var $wrap = $('<div></div>');
		var $list = $('<div class="schema-repeatable-list"></div>');
		var $addBtn = $('<button type="button" class="button schema-add-repeatable-btn"></button>')
			.text(isFaq ? '+ Add Q&A Pair' : '+ Add Breadcrumb Item');

		if (existingItems && existingItems.length) {
			existingItems.forEach(function (item) {
				$list.append(buildRepeatableItem(type, item));
			});
		}

		$addBtn.on('click', function () {
			$list.append(buildRepeatableItem(type, {}));
		});

		$wrap.append($list).append($addBtn);
		return $wrap;
	}

	function buildRepeatableItem(type, data) {
		var $item = $('<div class="schema-repeatable-item"></div>');
		var $fields = $('<div class="sf-item-fields"></div>');
		var $removeBtn = $('<button type="button" class="schema-repeatable-remove" title="Remove">&times;</button>');

		if (type === 'FAQ') {
			$fields.append(
				$('<input type="text" class="faq-question widefat" placeholder="Question">').val(data.name || '')
			);
			$fields.append(
				$('<textarea class="faq-answer widefat" rows="2" placeholder="Answer"></textarea>').val(
					data.acceptedAnswer ? data.acceptedAnswer.text : ''
				)
			);
		} else {
			$fields.append(
				$('<input type="text" class="bc-name widefat" placeholder="Item name">').val(data.name || '')
			);
			$fields.append(
				$('<input type="url" class="bc-url widefat" placeholder="https://example.com/page">').val(data.item || '')
			);
		}

		$removeBtn.on('click', function () {
			$item.remove();
		});

		$item.append($fields).append($removeBtn);
		return $item;
	}

	// ─── Row builder ─────────────────────────────────────────────────────────────

	function buildRow(schema) {
		schema = schema || {};
		var idx   = rowIndex++;
		var id    = schema.id || uniqueId();
		var type  = schema.type || 'Custom';
		var label = schema.label || '';
		var json  = schema.json || '';
		var enabled = (schema.enabled !== false);

		var tmpl = document.getElementById('schema-row-template');
		if (!tmpl) return null;

		var html = tmpl.innerHTML
			.replace(/{{INDEX}}/g, idx)
			.replace(/{{DISPLAY_INDEX}}/g, idx + 1)
			.replace(/{{ID}}/g, id);

		var $row = $(html);

		// Set initial values.
		$row.find('[name="schema_markup_items[' + idx + '][id]"]').val(id);
		$row.find('.schema-label-input').attr('name', 'schema_markup_items[' + idx + '][label]').val(label);
		$row.find('.schema-type-select').attr('name', 'schema_markup_items[' + idx + '][type]').val(type);
		$row.find('.schema-json-textarea').attr('name', 'schema_markup_items[' + idx + '][json]').val(json);
		$row.find('[name="schema_markup_items[' + idx + '][enabled]"]').prop('checked', enabled);

		// Update type label in header.
		$row.find('.schema-type-label').text(type);

		// Inject structured form for this type.
		var structuredData = parseStructuredData(type, json);
		var $sf = buildStructuredForm(type, idx, structuredData);
		$row.find('.schema-structured-form').replaceWith($sf);

		// Collapse/expand header click.
		$row.find('.schema-row-header').on('click', function (e) {
			if ($(e.target).is('button, input, label, select')) return;
			$row.toggleClass('is-collapsed');
		});

		// Type change.
		$row.find('.schema-type-select').on('change', function () {
			var newType = $(this).val();
			$row.find('.schema-type-label').text(newType);

			var $newSf = buildStructuredForm(newType, idx, {});
			$row.find('.schema-structured-form').replaceWith($newSf);

			// Show/hide generate button.
			updateToggleState($row);
		});

		// Label change updates header.
		$row.find('.schema-label-input').on('input', function () {
			var lbl = $(this).val();
			if (lbl) {
				$row.find('.schema-row-title').find('strong').text('Schema #' + (idx + 1) + ' — ' + lbl);
			}
		});

		// Toggle between JSON and structured form.
		$row.find('.schema-toggle-json-btn').on('click', function () {
			var $sf = $row.find('.schema-structured-form');
			var $ta = $row.find('.schema-json-textarea').closest('.schema-field-row');

			if ($sf.is(':visible')) {
				$sf.hide();
				$ta.show();
				$(this).text('Show Structured Form');
				$row.find('.schema-generate-btn').hide();
			} else {
				$sf.show();
				$ta.hide();
				$(this).text('Hide Structured Form');
				var curType = $row.find('.schema-type-select').val();
				if (curType !== 'Custom') {
					$row.find('.schema-generate-btn').show();
				}
			}
		});

		// Generate JSON button.
		$row.find('.schema-generate-btn').on('click', function () {
			var curType  = $row.find('.schema-type-select').val();
			var generator = JSON_GENERATORS[curType];
			if (!generator) return;
			try {
				var obj = cleanObj(generator($row));
				$row.find('.schema-json-textarea').val(JSON.stringify(obj, null, 2));
				clearJsonError($row);
			} catch (e) {
				showJsonError($row, 'Could not generate JSON: ' + e.message);
			}
		});

		// Remove button.
		$row.find('.schema-remove-btn').on('click', function (e) {
			e.stopPropagation();
			if (window.confirm('Remove this schema?')) {
				$row.remove();
				updateNoItemsMessage();
			}
		});

		// Show/hide generate button based on type.
		updateToggleState($row);

		return $row;
	}

	function updateToggleState($row) {
		var type = $row.find('.schema-type-select').val();
		var $sf = $row.find('.schema-structured-form');
		if (type === 'Custom') {
			$sf.hide();
			$row.find('.schema-toggle-json-btn').hide();
			$row.find('.schema-generate-btn').hide();
			$row.find('.schema-json-textarea').closest('.schema-field-row').show();
		} else {
			$row.find('.schema-toggle-json-btn').show();
		}
	}

	// ─── Parse structured data back from JSON ─────────────────────────────────────

	function parseStructuredData(type, jsonStr) {
		if (!jsonStr) return {};
		try {
			var obj = JSON.parse(jsonStr);
			if (type === 'FAQ' && obj.mainEntity) {
				return { pairs: obj.mainEntity };
			}
			if (type === 'BreadcrumbList' && obj.itemListElement) {
				return { items: obj.itemListElement };
			}
			if (type === 'Article') {
				return {
					headline: obj.headline || '',
					description: obj.description || '',
					authorName: obj.author ? obj.author.name : '',
					datePublished: obj.datePublished || '',
					dateModified: obj.dateModified || '',
					image: obj.image || '',
				};
			}
			if (type === 'Product' && obj.offers) {
				var avail = obj.offers.availability || '';
				avail = avail.replace('https://schema.org/', '');
				return {
					name: obj.name || '',
					description: obj.description || '',
					brand: obj.brand ? obj.brand.name : '',
					price: obj.offers.price || '',
					priceCurrency: obj.offers.priceCurrency || 'USD',
					availability: avail,
				};
			}
			if (type === 'Organization') {
				return {
					name: obj.name || '',
					url: obj.url || '',
					logo: obj.logo || '',
					description: obj.description || '',
					telephone: obj.telephone || '',
				};
			}
			if (type === 'WebSite') {
				var searchTarget = '';
				if (obj.potentialAction && obj.potentialAction.target) {
					searchTarget = obj.potentialAction.target.urlTemplate || obj.potentialAction.target || '';
				}
				return { name: obj.name || '', url: obj.url || '', searchTarget: searchTarget };
			}
			if (type === 'LocalBusiness') {
				var addr = obj.address || {};
				return {
					name: obj.name || '',
					streetAddress: addr.streetAddress || '',
					city: addr.addressLocality || '',
					state: addr.addressRegion || '',
					postalCode: addr.postalCode || '',
					telephone: obj.telephone || '',
					openingHours: obj.openingHours || '',
				};
			}
		} catch (e) { /* ignore */ }
		return {};
	}

	// ─── Validation ──────────────────────────────────────────────────────────────

	function showJsonError($row, msg) {
		$row.find('.schema-json-textarea').addClass('schema-json-error-state');
		$row.find('.schema-json-error').text(msg).show();
	}

	function clearJsonError($row) {
		$row.find('.schema-json-textarea').removeClass('schema-json-error-state');
		$row.find('.schema-json-error').hide().text('');
	}

	function validateAllRows() {
		var valid = true;
		$('.schema-row').each(function () {
			var $row = $(this);
			var enabled = $row.find('[name$="[enabled]"]').prop('checked');
			if (!enabled) {
				clearJsonError($row);
				return;
			}
			var json = $row.find('.schema-json-textarea').val().trim();
			if (!json) {
				showJsonError($row, 'JSON-LD is empty. Please enter valid JSON or remove this schema.');
				valid = false;
				return;
			}
			try {
				JSON.parse(json);
				clearJsonError($row);
			} catch (e) {
				showJsonError($row, 'Invalid JSON: ' + e.message);
				valid = false;
			}
		});
		return valid;
	}

	// ─── No-items message ────────────────────────────────────────────────────────

	function updateNoItemsMessage() {
		var $list = $('#schema-markup-list');
		if ($list.find('.schema-row').length === 0) {
			if (!$list.find('.schema-no-items').length) {
				$list.append('<p class="schema-no-items">No schemas added yet. Click "Add Schema" to get started.</p>');
			}
		} else {
			$list.find('.schema-no-items').remove();
		}
	}

	// ─── Init ─────────────────────────────────────────────────────────────────────

	$(document).ready(function () {
		var data = window.schemaMarkupData || {};

		// Render existing schemas.
		var existingSchemas = data.schemas || [];
		existingSchemas.forEach(function (schema) {
			var $row = buildRow(schema);
			if ($row) {
				$('#schema-markup-list').append($row);
			}
		});
		updateNoItemsMessage();

		// Add schema button.
		$(document).on('click', '#schema-add-btn', function () {
			var $row = buildRow({});
			if ($row) {
				$('#schema-markup-list .schema-no-items').remove();
				$('#schema-markup-list').append($row);
			}
		});

		// Validate on form submit.
		var $form = data.context === 'settings'
			? $('#schema-markup-settings-form')
			: $('form#post, form#post-new');

		$form.on('submit', function (e) {
			if (!validateAllRows()) {
				e.preventDefault();
				var $firstError = $('.schema-json-error-state').first();
				if ($firstError.length) {
					$('html, body').animate({ scrollTop: $firstError.offset().top - 80 }, 300);
				}
			}
		});
	});

}(jQuery));
