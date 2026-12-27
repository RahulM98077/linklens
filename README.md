# LinkLens

Explainable Phishing URL Detection Using Lightweight Machine Learning

Mini Project Work (24AM5PWMPW), Review 1, B.M.S. College of Engineering.

- Rahul Mahaseth
- Shekhar Mandal
- Semester 5, Section C
- Guide: Prof. Renuka Devi K

## Run the demo

The trained model is included. The demo requires Python 3 to serve the files and a modern browser; no package installation, API key or GPU is needed.

```bash
python3 start.py
```

Open `http://127.0.0.1:8765` in your browser. On Windows, use `python start.py` or `py start.py`. Stop the server with Ctrl+C. If the port is busy, run `python3 start.py --port 8766`.

Do not open `docs/index.html` directly: browser module and JSON loading require the local HTTP server. All application assets are included and the scanner works without external services. The IEEE and dataset reference links require internet access.

## Features

- Single URL checks and batches of up to 50 URLs, with plain-text import.
- Local inference with a trained 10-feature Logistic Regression model.
- Exact per-feature additive contributions to the model's log-odds.
- Browser-local scan history (optional), CSV export and JSON analysis export.
- A research dashboard with measured metrics, split details, stress probes, limitations and eight verified IEEE references.
- Responsive desktop/mobile layout and keyboard controls.
- A Training Arena with 30 fictional links, large text, read-aloud support and five-link practice sets.

## What the result means

The displayed number is an **uncalibrated model score**, not a measured real-world probability. “Low risk” does not guarantee safety. The app never opens or downloads the website being checked. It cannot inspect a login form, detect a compromised page, follow a redirect or verify a domain's reputation.

PhiUSIIL contains collection bias. We deployed a reduced model after URL-shape diagnostics showed strong shortcuts in the larger model. Residual sensitivity to HTTP and query structure remains. This is an academic research prototype; the score must not be used as an automated security decision.

## Measured exploratory benchmark

234,894 retained URLs; 166,650 training, 34,197 validation and 34,047 test. Registered domains are disjoint across splits. The positive class is phishing.

| Model | Accuracy | Phishing precision | Phishing recall | Phishing F1 |
|---|---:|---:|---:|---:|
| Logistic Regression, 10 features (deployed) | 92.36% | 95.69% | 84.97% | 90.01% |
| Logistic Regression, 14 features | 95.60% | 97.20% | 91.78% | 94.41% |
| Random Forest, 14 features | 96.99% | 97.80% | 94.68% | 96.22% |

These comparisons informed engineering discussion and are exploratory. A fresh external dataset is required for confirmatory testing and any generalisation claim. Full precision values and protocols are in `docs/model/metrics.json`.

## Reproduce training and tests

See `ml/README.md`. It contains the official dataset download link, label mapping, exact split procedure, dependencies, training command and limitations. Dataset files are excluded from this package; do not visit URLs contained in the dataset.

If Node.js is installed:

```bash
npm test
```

The tests verify Python/JavaScript prediction parity, explanation sums, malformed input rejection, model loading and that inference never fetches the submitted URL.

## Files

- `docs/`: the complete static web app and pretrained model.
- `ml/`: reproducible Python training and feature extraction.
- `tests/`: prediction-parity fixtures and meaningful engine checks.
- `start.py`: standard-library local demo server.

## Data attribution

Arvind Prasad and Shalini Chandra, *PhiUSIIL Phishing URL (Website)*, UCI Machine Learning Repository, CC BY 4.0. https://archive.ics.uci.edu/dataset/967/phiusiil+phishing+url+dataset

The model uses recomputed URL-only features from this dataset. The eight-paper review includes evidence notes distinguishing inspected full-text sections from abstract-only evidence. Proposed research contributions remain subject to the literature review and additional experiments.


## Training Arena

Open `#arena` to practise checking one URL at a time. Swipe left for **Unsafe**
and right for **Safe**, use the large buttons, or press the arrow keys.
There are 15 fictional websites with a matching link and an imitation for
each one. The links are plain text and cannot be opened.

In this exercise, each site's expected hostname is its name without spaces
followed by `.test`. Only an exact match counts as Safe. These labels apply
to the exercise alone. A real URL's spelling cannot establish its safety.

Only **Unsafe links marked Safe** get an explanation. The exercise highlights
the misleading part of the URL, explains it and shows the expected site name.
Every other answer gets a short verdict. Learners can retry missed links or
try five more. The scanner works independently.

The text size preference and whether link practice has started are saved
locally when available. Answers stay in memory. Read aloud prefers a local
English voice when available. It reads only practice content.

Run `npm test` to verify the 30 fictional addresses, all four choice/outcome
combinations, grading, retries, swipe thresholds and the existing scanner.
See [IANA's special-use domains](https://www.iana.org/assignments/special-use-domain-names)
for the reserved `.test` suffix.

## GitHub Pages

This project is prepared for GitHub Pages with no build step. In repository Settings,
open Pages, choose **Deploy from a branch**, and select **main /docs**.
The included `.nojekyll` file serves the static app directly. Relative asset URLs
support GitHub project-site paths. Future pushes to main update the published site.

Run the tests with `npm test` or the individual Node.js commands in `package.json`.
The raw dataset, private review paperwork, phone numbers, credentials and hosting
account configuration are excluded from this repository.
