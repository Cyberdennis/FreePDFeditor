<?php
/**
 * Plugin Name: FreePDFEditor
 * Plugin URI: https://github.com/hans-robotics/freepdfeditor-wordpress-plugin
 * Description: Embed a standalone, browser-based PDF editor on any WordPress page. No external APIs, services, themes, or plugins required.
 * Version: 1.0.0
 * Author: Hans Robotics
 * Author URI: https://github.com/hans-robotics
 * License: GPL-2.0-or-later
 * License URI: https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain: freepdfeditor
 *
 * @package FreePDFEditor
 */

if (!defined('ABSPATH')) {
    exit;
}

define('FREEPDFEDITOR_VERSION', '1.0.0');
define('FREEPDFEDITOR_PLUGIN_DIR', plugin_dir_path(__FILE__));
define('FREEPDFEDITOR_PLUGIN_URL', plugin_dir_url(__FILE__));

function freepdfeditor_asset_manifest() {
    static $manifest = null;

    if (null !== $manifest) {
        return $manifest;
    }

    $manifest_path = FREEPDFEDITOR_PLUGIN_DIR . 'assets/.vite/manifest.json';
    if (!file_exists($manifest_path)) {
        $manifest = array();
        return $manifest;
    }

    $decoded = json_decode((string) file_get_contents($manifest_path), true);
    $manifest = is_array($decoded) ? $decoded : array();
    return $manifest;
}

function freepdfeditor_enqueue_assets() {
    $manifest = freepdfeditor_asset_manifest();
    $entry = isset($manifest['src/main.tsx']) && is_array($manifest['src/main.tsx'])
        ? $manifest['src/main.tsx']
        : null;

    if (!$entry || empty($entry['file'])) {
        return;
    }

    if (!empty($entry['css']) && is_array($entry['css'])) {
        foreach ($entry['css'] as $index => $css_file) {
            wp_enqueue_style(
                'freepdfeditor-app-' . (int) $index,
                FREEPDFEDITOR_PLUGIN_URL . 'assets/' . ltrim((string) $css_file, '/'),
                array(),
                FREEPDFEDITOR_VERSION
            );
        }
    }

    wp_enqueue_script(
        'freepdfeditor-app',
        FREEPDFEDITOR_PLUGIN_URL . 'assets/' . ltrim((string) $entry['file'], '/'),
        array(),
        FREEPDFEDITOR_VERSION,
        true
    );

    wp_script_add_data('freepdfeditor-app', 'type', 'module');
}

function freepdfeditor_shortcode($atts = array()) {
    freepdfeditor_enqueue_assets();

    $atts = shortcode_atts(
        array(
            'height' => '900px',
        ),
        $atts,
        'freepdfeditor'
    );

    $height = sanitize_text_field((string) $atts['height']);

    return sprintf(
        '<div class="freepdfeditor-wp-shell" style="min-height:%1$s"><div data-freepdfeditor-root></div></div>',
        esc_attr($height)
    );
}

add_shortcode('freepdfeditor', 'freepdfeditor_shortcode');
add_shortcode('free_pdf_editor', 'freepdfeditor_shortcode');

function freepdfeditor_module_script_tag($tag, $handle, $src) {
    if ('freepdfeditor-app' !== $handle) {
        return $tag;
    }

    return sprintf(
        '<script type="module" src="%1$s" id="%2$s-js"></script>' . "\n",
        esc_url($src),
        esc_attr($handle)
    );
}

add_filter('script_loader_tag', 'freepdfeditor_module_script_tag', 10, 3);
