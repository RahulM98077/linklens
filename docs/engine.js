/** LinkLens: local URL features and exported Logistic Regression inference.
 * Target links are never fetched. Model assets are the only network requests.
 */
const TERMS = ['login','verify','secure','account','update','signin','confirm','bank','password','wallet'];
export const FEATURE_NAMES = ['url_length','hostname_length','hostname_dots','hostname_hyphens','hostname_digit_ratio','path_length','query_length','percent_count','path_depth','uses_https','sensitive_terms','ip_hostname','punycode_hostname','query_parameters'];

export function normalizeUrl(value) {
  if (typeof value !== 'string') throw new Error('Enter a website link.');
  value = value.trim();
  if (!value || value.length > 8192) throw new Error('Enter a link between 1 and 8,192 characters.');
  if (/[^\x21-\x7e]/.test(value) || value.includes('\\')) throw new Error('Use an ASCII URL without spaces or backslashes; encode international text first.');
  if (!/^https?:\/\//i.test(value)) {
    if (value.includes('://') || /^(?:javascript|data|file|ftp|mailto|tel):/i.test(value)) throw new Error('Only HTTP and HTTPS website links are supported.');
    value = `https://${value}`;
  }
  const match = value.match(/^(https?):\/\/([^/?#]+)([^?#]*)(?:\?([^#]*))?(?:#(.*))?$/i);
  if (!match) throw new Error('Enter a valid HTTP or HTTPS link.');
  let [, scheme, authority, path, query, fragment] = match;
  scheme = scheme.toLowerCase();
  if (authority.includes('@')) throw new Error('Remove embedded usernames or passwords before analysing this link.');
  if (authority.includes('[') || authority.includes(']')) throw new Error("IPv6 address links are outside this prototype's scope.");
  const parts = authority.split(':');
  if (parts.length > 2) throw new Error('The hostname or port is invalid.');
  const hostname = parts[0].toLowerCase().replace(/\.+$/, '');
  if (!hostname || hostname.length > 253) throw new Error('The hostname is invalid.');
  const labels = hostname.split('.');
  if (labels.length < 2 || labels.some(s => !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(s))) throw new Error('Use a complete hostname, such as example.com.');
  const ip = /^\d+\.\d+\.\d+\.\d+$/.test(hostname);
  if (ip && labels.some(s => Number(s) > 255 || (s.length > 1 && s[0] === '0'))) throw new Error('Use a valid dotted IPv4 address.');
  if (!ip && /^\d+$/.test(labels.at(-1))) throw new Error('The hostname is invalid.');
  let port = '';
  if (parts.length === 2) {
    if (!/^\d{1,5}$/.test(parts[1]) || Number(parts[1]) < 1 || Number(parts[1]) > 65535) throw new Error('Use a valid port between 1 and 65535.');
    if (!((scheme === 'https' && Number(parts[1]) === 443) || (scheme === 'http' && Number(parts[1]) === 80))) port = `:${Number(parts[1])}`;
  }
  path = path || '/';
  const normalizedUrl = `${scheme}://${hostname}${port}${path}${query !== undefined ? '?' + query : ''}${fragment !== undefined ? '#' + fragment : ''}`;
  return {normalizedUrl,hostname,scheme,path,query:query || '',ip,port};
}

const count = (s, literal) => s.split(literal).length - 1;
export function extractFeatures(input) {
  const u = normalizeUrl(input);
  const raw = u.normalizedUrl, host = u.hostname, lower = raw.toLowerCase();
  const values = [raw.length,host.length,count(host,'.'),count(host,'-'),(host.match(/[0-9]/g)||[]).length/host.length,
    u.path.length,u.query.length,count(raw,'%'),u.path.split('/').filter(Boolean).length,Number(u.scheme==='https'),
    TERMS.reduce((n,t)=>n+count(lower,t),0),Number(u.ip),Number(host.split('.').some(s=>s.startsWith('xn--'))),u.query.split('&').filter(Boolean).length];
  return {url:u,values};
}

export async function loadModel(url = new URL('./model/model.json', import.meta.url)) {
  const response = await fetch(url);
  if (!response.ok) throw new Error('The local model could not be loaded. Please reload the page.');
  const model = await response.json();
  if (model.schema_version !== 1 || model.positive_class !== 'phishing' || !Array.isArray(model.features) || model.features.length === 0 || model.features.some(f=>!FEATURE_NAMES.includes(f.name)) || new Set(model.features.map(f=>f.name)).size !== model.features.length) throw new Error('The model version is incompatible with this interface.');
  for (const key of ['mean','scale','coefficients']) {
    if (model[key]?.length !== model.features.length || !model[key].every(Number.isFinite)) throw new Error('The model data is incomplete.');
  }
  if (model.scale.some(s=>s<=0) || !Number.isFinite(model.intercept)) throw new Error('The model data is invalid.');
  return model;
}

export function analyzeUrl(input, model) {
  const start = typeof performance !== 'undefined' ? performance.now() : Date.now();
  if (!model) throw new Error('Wait for the model to finish loading.');
  const {url, values} = extractFeatures(input);
  const features = model.features.map((feature,i) => {
    const value = values[FEATURE_NAMES.indexOf(feature.name)];
    return {...feature,value,standardizedValue:(value-model.mean[i])/model.scale[i],contribution:((value-model.mean[i])/model.scale[i])*model.coefficients[i]};
  });
  const logOdds = features.reduce((sum,f)=>sum+f.contribution,model.intercept);
  const probability = logOdds >= 0 ? 1/(1+Math.exp(-logOdds)) : Math.exp(logOdds)/(1+Math.exp(logOdds));
  const riskLabel = probability < model.risk_thresholds.low ? 'Low risk' : probability >= model.risk_thresholds.high ? 'High risk' : 'Needs caution';
  const warnings = ['This score analyses URL text only. A low score does not guarantee a safe website.'];
  if (url.scheme === 'http') warnings.push('The link uses HTTP. This is a connection-security signal, not proof of phishing.');
  if (url.ip) warnings.push('The hostname is an IPv4 address rather than a domain name.');
  if (url.hostname.split('.').some(s=>s.startsWith('xn--'))) warnings.push('The hostname contains punycode. International domain names can be legitimate; inspect the actual destination carefully.');
  if (values[0] > 250) warnings.push('This unusually long URL may be outside common training examples.');
  if (/(?:^|\.)example\.(?:com|org|net)$/.test(url.hostname) || /\.(?:test|example|invalid|localhost)$/.test(url.hostname)) warnings.push('This is a reserved demonstration domain. Its score illustrates model behaviour, not a verified threat.');
  if (url.path !== '/' || url.query) warnings.push('The reduced model avoids direct URL/path-length features, but dataset bias and false alarms remain possible.');
  const observations = [];
  if (values[2] >= 3) observations.push('Several hostname levels can make the destination harder to inspect.');
  if (values[10] > 0) observations.push('The URL includes account-related words. These also occur on legitimate sites.');
  if (values[7] > 0) observations.push('Percent-encoding appears in this URL. Encoding is common and is not proof of malicious intent.');
  return {normalizedUrl:url.normalizedUrl,hostname:url.hostname,probability,riskLabel,features,warnings,observations,
    modelName:model.model_name,modelId:model.model_id,logOdds,intercept:model.intercept,
    predictedClass:probability>=model.threshold?'phishing':'legitimate',
    explanation:model.explanation,elapsedMs:(typeof performance !== 'undefined' ? performance.now() : Date.now())-start};
}
