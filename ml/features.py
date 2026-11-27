"""Strict, deterministic URL-only features. Never accesses the target URL."""
import re
from urllib.parse import urlsplit

FEATURES = [
    ('url_length', 'URL length'),
    ('hostname_length', 'Hostname length'),
    ('hostname_dots', 'Dots in hostname'),
    ('hostname_hyphens', 'Hyphens in hostname'),
    ('hostname_digit_ratio', 'Digit share in hostname'),
    ('path_length', 'Path length'),
    ('query_length', 'Query length'),
    ('percent_count', 'Percent-encoded markers'),
    ('path_depth', 'Path depth'),
    ('uses_https', 'HTTPS scheme'),
    ('sensitive_terms', 'Account-related terms'),
    ('ip_hostname', 'IP address hostname'),
    ('punycode_hostname', 'Punycode hostname'),
    ('query_parameters', 'Query parameters'),
]
TERMS = ['login','verify','secure','account','update','signin','confirm','bank','password','wallet']
REDUCED = [i for i, (n, _) in enumerate(FEATURES) if n not in {'url_length','path_length','query_length','path_depth'}]

def normalize_url(value):
    if not isinstance(value, str):
        raise ValueError('Enter a website link.')
    value = value.strip()
    if not value or len(value) > 8192:
        raise ValueError('Enter a link between 1 and 8,192 characters.')
    if re.search(r'[^\x21-\x7e]', value) or '\\' in value:
        raise ValueError('Use an ASCII URL without spaces or backslashes; encode international text first.')
    if not re.match(r'^https?://', value, re.I):
        if '://' in value or re.match(r'^(?:javascript|data|file|ftp|mailto|tel):', value, re.I):
            raise ValueError('Only HTTP and HTTPS website links are supported.')
        value = 'https://' + value
    m = re.match(r'^(https?)://([^/?#]+)([^?#]*)(?:\?([^#]*))?(?:#(.*))?$', value, re.I)
    if not m:
        raise ValueError('Enter a valid HTTP or HTTPS link.')
    scheme, authority, path, query, fragment = m.groups()
    scheme = scheme.lower()
    if '@' in authority:
        raise ValueError('Remove embedded usernames or passwords before analysing this link.')
    if '[' in authority or ']' in authority:
        raise ValueError('IPv6 address links are outside this prototype\'s scope.')
    parts = authority.split(':')
    if len(parts) > 2:
        raise ValueError('The hostname or port is invalid.')
    hostname = parts[0].lower().rstrip('.')
    if not hostname or len(hostname) > 253:
        raise ValueError('The hostname is invalid.')
    labels = hostname.split('.')
    if len(labels) < 2 or any(not re.fullmatch(r'[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?', s) for s in labels):
        raise ValueError('Use a complete hostname, such as example.com.')
    ip = bool(re.fullmatch(r'\d+\.\d+\.\d+\.\d+', hostname))
    if ip and (any(int(s) > 255 or (len(s) > 1 and s[0] == '0') for s in labels)):
        raise ValueError('Use a valid dotted IPv4 address.')
    if not ip and re.fullmatch(r'\d+', labels[-1]):
        raise ValueError('The hostname is invalid.')
    port = ''
    if len(parts) == 2:
        if not re.fullmatch(r'\d{1,5}', parts[1]) or not 1 <= int(parts[1]) <= 65535:
            raise ValueError('Use a valid port between 1 and 65535.')
        if not ((scheme == 'https' and int(parts[1]) == 443) or (scheme == 'http' and int(parts[1]) == 80)):
            port = ':' + str(int(parts[1]))
    path = path or '/'
    normalized = scheme + '://' + hostname + port + path
    if query is not None:
        normalized += '?' + query
    if fragment is not None:
        normalized += '#' + fragment
    return {'normalizedUrl': normalized, 'hostname': hostname, 'scheme': scheme, 'path': path, 'query': query or '', 'ip': ip, 'port': port}

def extract_features(value):
    u = normalize_url(value)
    raw, host, path, query = u['normalizedUrl'], u['hostname'], u['path'], u['query']
    lower = raw.lower()
    values = [
        len(raw), len(host), host.count('.'), host.count('-'),
        sum(c.isdigit() for c in host) / len(host),
        len(path), len(query), raw.count('%'),
        len([p for p in path.split('/') if p]),
        int(u['scheme'] == 'https'), sum(lower.count(t) for t in TERMS),
        int(u['ip']), int(any(p.startswith('xn--') for p in host.split('.'))),
        len([p for p in query.split('&') if p]),
    ]
    return u, values
