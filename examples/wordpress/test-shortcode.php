<?php
// Run only on a disposable WordPress site with the local prototype active.
// wp eval-file /path/to/test-shortcode.php --url=https://example.test
defined( 'ABSPATH' ) || exit;

$expect = static function ( $ok, $label ) {
    if ( ! $ok ) {
        throw new RuntimeException( $label );
    }
    echo 'PASS ' . $label . PHP_EOL;
};
$expect( shortcode_exists( 'humanorigin_pair' ), 'shortcode registered' );
$fr = do_shortcode( '[humanorigin_pair lang="fr-CA"]' );
$en = do_shortcode( '[humanorigin_pair lang="en_GB"]' );
$expect( str_contains( $fr, '<humanorigin-pair-check lang="fr">' ), 'French' );
$expect( str_contains( $en, '<humanorigin-pair-check lang="en">' ), 'English' );
$expect( do_shortcode( '[humanorigin_pair lang="invalid" title="ignored"]' ) === do_shortcode( '[humanorigin_pair]' ), 'unknown language falls back to locale' );
$expect( do_shortcode( '[humanorigin_pair lang="fr"]ignored[/humanorigin_pair]' ) === $fr, 'enclosed input ignored' );
$expect( substr_count( do_shortcode( '[humanorigin_pair] [humanorigin_pair]' ), '<humanorigin-pair-check ' ) === 2, 'two instances' );
$expect( ! preg_match( '/<script|<form|<input|https?:/i', $fr . $en ), 'no form or link in shortcode markup' );

$external = static function () {
    return 'https://other.invalid/example.mjs';
};
add_filter( 'plugins_url', $external );
try {
    $result = do_shortcode( '[humanorigin_pair lang="en"]' );
    $expect( str_contains( $result, 'Comparison unavailable' ) && ! str_contains( $result, '<' ), 'differing asset host refused' );
} finally {
    remove_filter( 'plugins_url', $external );
}
