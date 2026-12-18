<?php
/**
 * Plugin Name: HumanOrigin Local Pair (prototype)
 * Description: Compare a file with the fingerprint in a VS Code Record using [humanorigin_pair].
 * Version: 0.1.0
 * Requires at least: 6.9
 * Requires PHP: 8.1
 * Update URI: false
 */

namespace HumanOrigin\LocalPair;

defined( 'ABSPATH' ) || exit;

function render( $attributes = array() ): string {
    $lang = is_array( $attributes ) ? ( $attributes['lang'] ?? '' ) : '';
    if ( ! is_string( $lang ) || ! preg_match( '/^(fr|en)(?:[-_][a-z]{2})?$/iD', $lang ) ) {
        $lang = get_locale();
    }
    $lang = preg_match( '/^fr(?:[-_]|$)/i', $lang ) ? 'fr' : 'en';
    $fallback = 'fr' === $lang
        ? 'Comparaison indisponible. Vérifiez JavaScript et le chargement du module local.'
        : 'Comparison unavailable. Check JavaScript and the local module.';

    $script = plugins_url( 'assets/humanorigin-pair-check.mjs', __FILE__ );
    $origin = wp_parse_url( home_url( '/' ) );
    $source = wp_parse_url( $script );
    if ( ! is_array( $origin ) || ! is_array( $source ) ||
        ! isset( $source['scheme'], $source['host'] ) ||
        ! in_array( $source['scheme'], array( 'https', 'http' ), true ) ||
        isset( $source['user'] ) || isset( $source['pass'] ) ) {
        return esc_html( $fallback );
    }
    // CLI and some proxies omit the HTTPS flag. Only upgrade to the home scheme.
    if ( 'https' === ( $origin['scheme'] ?? null ) && 'http' === $source['scheme'] ) {
        $script = set_url_scheme( $script, 'https' );
        $source = wp_parse_url( $script );
    }
    foreach ( array( 'scheme', 'host', 'port' ) as $field ) {
        if ( ( $origin[ $field ] ?? null ) !== ( $source[ $field ] ?? null ) ) {
            return esc_html( $fallback );
        }
    }

    wp_enqueue_script_module(
        'humanorigin-local-pair',
        $script,
        array(),
        '0.1.0',
        array( 'in_footer' => true )
    );
    return sprintf(
        '<humanorigin-pair-check lang="%s">%s</humanorigin-pair-check>',
        esc_attr( $lang ),
        esc_html( $fallback )
    );
}

add_shortcode( 'humanorigin_pair', __NAMESPACE__ . '\\render' );
