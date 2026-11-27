# LinkLens model and benchmark

This is a reproducible academic prototype, not a website reputation service. It never visits submitted URLs. The browser applies exported Logistic Regression coefficients to locally extracted URL text features. Exact additive contributions explain model log-odds; they do not explain a website's actual intent.

## Data

- Dataset: PhiUSIIL Phishing URL (Website), Arvind Prasad and Shalini Chandra, UCI Machine Learning Repository.
- Dataset page: https://archive.ics.uci.edu/dataset/967/phiusiil+phishing+url+dataset
- Download: https://archive.ics.uci.edu/static/public/967/phiusiil%2Bphishing%2Burl%2Bdataset.zip
- License: CC BY 4.0. Cite the dataset authors and source when using it.
- Official label 1 = legitimate; label 0 = phishing. Training reverses these to make phishing the positive class.
- Only `URL` and `label` are read. All lexical features are recomputed. Dataset-provided webpage, similarity, probability and content features are not used.
- The raw dataset is deliberately excluded from the application package. Never navigate to URLs in the dataset.

## Reproduce

Use Python 3.12 and create an isolated environment, then install `ml/requirements.txt`. Download and extract the official ZIP outside the Site source folder. From the project root:

```bash
python -m pip install -r ml/requirements.txt
python ml/train.py --data /absolute/path/PhiUSIIL_Phishing_URL_Dataset.csv --output docs/model
node tests/model.test.mjs
```

No API key, paid inference service or GPU is required. The saved model runs entirely in browser JavaScript. Training uses CPU.

## Experimental protocol

1. Validate supported ASCII HTTP(S) URLs, normalize scheme/hostname/default port/empty path, then remove duplicate normalized URLs. Conflicting labels are excluded.
2. Group by registered domain using the offline Public Suffix List bundled with tldextract 5.1.2, including private suffixes. No PSL update is fetched.
3. Split domain groups into approximately 70% training / 15% validation / 15% test, with seeds 42 and 43. Row proportions vary with group size. Assert that no registered domain occurs in more than one split.
4. Fit StandardScaler on training data only. Train fixed Logistic Regression and Random Forest configurations. Report validation and test metrics separately; do not tune on the test set.
5. Compare the 14-feature model with a 10-feature ablation that drops URL length, path length, query length and path depth. This is a prespecified feature-group ablation, not an automatic feature-selection claim.
6. Deploy the reduced Logistic Regression after exploratory, unlabelled path/scheme sensitivity probes exposed shortcuts in the full model. This is an engineering choice for interpretability and reduced path-length dependence, not a claim that it wins the benchmark. All reported test comparisons are exploratory; a fresh external dataset is needed for confirmatory evaluation.
7. Apply binary threshold 0.5 for metrics. UI bands of 0.25 and 0.75 are illustrative only and have not been calibrated for real-world threat prevalence.

`docs/model/metrics.json` records dataset hash, retained/excluded counts, split counts, algorithms, parameters, metrics, confusion matrices, environment and limitations. `ml/split_manifest.json` stores reproducibility hashes of split indices. Confusion matrices use true classes as rows, predicted classes as columns, in `[legitimate, phishing]` order.

## Limits and bias

High offline accuracy does not establish real-world safety. PhiUSIIL contains collection artefacts, notably differences between benign root-page URLs and phishing URLs with paths. The full model strongly reacts to paths on reserved example domains. The stress probes are unlabelled synthetic strings and are not counted as real-world accuracy evidence. Domain grouping reduces domain leakage but does not remove source/collection bias. External and time-separated evaluation are future work.

The parser intentionally rejects embedded credentials, IPv6, whitespace, backslashes, non-ASCII strings and malformed/overlong inputs. Internationalized URLs must first use punycode/percent encoding. This scope and excluded row counts are disclosed. Input with HTTPS can still be malicious; an HTTP link is not necessarily phishing.

## Verification

The test suite checks identical Python/JavaScript feature vectors and predictions for reserved-domain cases, exact explanation summation, invalid-input rejection, domain-scope warnings and score ranges. It uses no active phishing URLs.

Latency in `metrics.json` is the median of five warmed CPU `predict_proba` batches divided by the batch size, excluding feature extraction and UI. It is not end-to-end interactive latency. The UI's measured duration is separate.
