<?php
/**
 * Shared Helper Functions
 * 
 * Common helper functions used across API endpoints
 */

/**
 * Format bytes for human reading
 * 
 * @param int|float $bytes Number of bytes
 * @param int $precision Decimal precision (default: 2)
 * @return string Formatted string (e.g., "1.5 MB")
 */
function formatBytes($bytes, $precision = 2): string {
    if ($bytes < 0) {
        return '0 B';
    }
    
    $units = ['B', 'KB', 'MB', 'GB'];
    $unitIndex = 0;
    
    while ($bytes >= 1024 && $unitIndex < count($units) - 1) {
        $bytes /= 1024;
        $unitIndex++;
    }
    
    return round($bytes, $precision) . ' ' . $units[$unitIndex];
}

