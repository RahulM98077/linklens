"""Reproducible PhiUSIIL lexical-only benchmark and portable LR model export."""
import argparse, csv, hashlib, json, platform, time
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path
import numpy as np
import sklearn
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import GroupShuffleSplit
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, confusion_matrix, roc_auc_score
import tldextract
from features import FEATURES, REDUCED, extract_features

def score(y, probability):
    pred = probability >= 0.5
    return dict(accuracy=float(accuracy_score(y, pred)), precision=float(precision_score(y,pred,zero_division=0)),
        recall=float(recall_score(y,pred,zero_division=0)), f1=float(f1_score(y,pred,zero_division=0)),
        roc_auc=float(roc_auc_score(y,probability)), confusion_matrix=confusion_matrix(y,pred,labels=[0,1]).tolist(),
        false_positive_rate=float(((pred==1)&(y==0)).sum()/(y==0).sum()),
        false_negative_rate=float(((pred==0)&(y==1)).sum()/(y==1).sum()))

def main():
    ap=argparse.ArgumentParser();ap.add_argument('--data',required=True);ap.add_argument('--output',default='docs/model');args=ap.parse_args()
    data=Path(args.data);out=Path(args.output);out.mkdir(parents=True,exist_ok=True)
    extractor=tldextract.TLDExtract(suffix_list_urls=(),cache_dir=None,include_psl_private_domains=True)
    retained={}; conflicts=set();invalid=0;raw_count=0;duplicate_count=0
    with data.open(newline='',encoding='utf-8-sig') as f:
        for row in csv.DictReader(f):
            raw_count+=1
            try:
                url,features=extract_features(row['URL'])
                y=1-int(row['label']) # Official labels: 0 phishing / 1 legitimate. Our positive class is phishing.
                key=url['normalizedUrl']
                if key in retained:
                    duplicate_count+=1
                    if retained[key][1]!=y:conflicts.add(key)
                    continue
                ext=extractor(url['hostname'])
                group=ext.registered_domain or url['hostname']
                retained[key]=(features,y,group)
            except (ValueError,TypeError,KeyError):invalid+=1
    for key in conflicts:retained.pop(key,None)
    records=list(retained.items())
    X=np.asarray([v[0] for _,v in records],dtype=float); y=np.asarray([v[1] for _,v in records]);groups=np.asarray([v[2] for _,v in records])
    idx=np.arange(len(y));tr,rest=next(GroupShuffleSplit(n_splits=1,test_size=0.3,random_state=42).split(X,y,groups))
    vrel,trel=next(GroupShuffleSplit(n_splits=1,test_size=0.5,random_state=43).split(X[rest],y[rest],groups[rest]));va=rest[vrel];te=rest[trel]
    assert not(set(groups[tr])&set(groups[va]) or set(groups[tr])&set(groups[te]) or set(groups[va])&set(groups[te]))
    print('Dataset / splits:',raw_count,len(y),len(tr),len(va),len(te),flush=True)
    scaler=StandardScaler().fit(X[tr]);zs=scaler.transform(X)
    experiments=[];fitted={}
    for name,columns,est in [
        ('Logistic Regression (14 features)',list(range(len(FEATURES))),LogisticRegression(max_iter=1500,random_state=42)),
        ('Random Forest (14 features)',list(range(len(FEATURES))),RandomForestClassifier(n_estimators=100,max_depth=14,min_samples_leaf=10,n_jobs=4,random_state=42)),
        ('Logistic Regression (10 features)',REDUCED,LogisticRegression(max_iter=1500,random_state=42)),
    ]:
        XX=zs[:,columns] if isinstance(est,LogisticRegression) else X[:,columns]
        started=time.perf_counter();est.fit(XX[tr],y[tr]);training=time.perf_counter()-started
        val=score(y[va],est.predict_proba(XX[va])[:,1]);test=score(y[te],est.predict_proba(XX[te])[:,1])
        sample=XX[te[:min(2000,len(te))]];est.predict_proba(sample)
        timing=[]
        for _ in range(5):
            st=time.perf_counter();est.predict_proba(sample);timing.append((time.perf_counter()-st)*1000/len(sample))
        result={'name':name,'feature_count':len(columns),'feature_names':[FEATURES[i][0] for i in columns],
            'train_seconds':training,'validation':val,'test':test,'batch_inference_ms_per_url':float(np.median(timing)),
            'latency_protocol':'Median of 5 predict_proba batches, up to 2000 held-out feature vectors, after one warmup; excludes parsing and UI; same host CPU.'}
        experiments.append(result);print(name,json.dumps(test),flush=True)
        fitted[name]=est
    full=fitted['Logistic Regression (14 features)']
    final=fitted['Logistic Regression (10 features)']
    deployed_columns=REDUCED
    model={'schema_version':1,'model_name':'Logistic Regression','model_id':'linklens-lr10-phiusiil-v1','feature_count':10,'deployment_reason':'Reduced features avoid direct URL, path and query lengths and path depth after exploratory sensitivity probes exposed shortcuts in the full model.',
        'features':[{'name':FEATURES[i][0],'label':FEATURES[i][1]} for i in deployed_columns], 'mean':scaler.mean_[deployed_columns].tolist(),'scale':scaler.scale_[deployed_columns].tolist(),
        'coefficients':final.coef_[0].tolist(),'intercept':float(final.intercept_[0]),'positive_class':'phishing',
        'threshold':0.5,'risk_thresholds':{'low':0.25,'high':0.75},
        'risk_threshold_note':'Display bands are illustrative; binary benchmark uses 0.5. Scores are not calibrated probabilities of real-world harm.',
        'dataset':'UCI PhiUSIIL','training_rows':len(tr),'test_rows':len(te),
        'explanation':'Exact additive standardized-feature contributions to model log-odds, relative to training-feature means. Positive increases phishing score; not causal evidence.',
        'scope':'ASCII HTTP(S) URLs with public-style hostnames or dotted IPv4; no credentials, IPv6, network visits, DNS, page content or reputation feeds.',
        'version_date':'2026-11-27'}
    (out/'model.json').write_text(json.dumps(model,indent=2))
    # Label-free stress probes test sensitivity, not correctness or additional evaluation accuracy.
    probes=[]
    for raw in ['https://example.com/','https://example.com/articles/2026/11/research-notes','https://example.com/search?q=machine+learning&page=2','http://example.com/','https://example.com/account/login','https://account-verify.example.test/login?confirm=1']:
        u,values=extract_features(raw);scaled=scaler.transform([values]);prob=float(final.predict_proba(scaled[:,deployed_columns])[0,1]);probes.append({'url':raw,'score':prob,'full_model_score':float(full.predict_proba(scaled)[0,1])})
    counts=lambda a:dict(rows=len(a),legitimate=int((y[a]==0).sum()),phishing=int((y[a]==1).sum()),registered_domains=len(set(groups[a])))
    metrics={'generated_utc':datetime.now(timezone.utc).isoformat(),'dataset':{'name':'PhiUSIIL Phishing URL (Website)','source':'https://archive.ics.uci.edu/dataset/967/phiusiil+phishing+url+dataset','download':'https://archive.ics.uci.edu/static/public/967/phiusiil%2Bphishing%2Burl%2Bdataset.zip',
        'authors':'Arvind Prasad and Shalini Chandra','license':'CC BY 4.0','csv_sha256':hashlib.sha256(data.read_bytes()).hexdigest(),
        'raw_rows':raw_count,'retained_rows':len(y),'unsupported_or_invalid_rows':invalid,'duplicate_rows_removed':duplicate_count,'conflicting_normalized_urls_removed':len(conflicts)},
        'split':{'method':'GroupShuffleSplit on registered domain using the tldextract bundled offline PSL, including private suffixes. 70/15/15 domain target; sample counts differ by group sizes.','seeds':[42,43],'train':counts(tr),'validation':counts(va),'test':counts(te),'domain_overlap':0,
            'preprocessing':'ASCII URL syntax validation, normalization and deduplication before splitting. StandardScaler fits training rows only. Raw URL and labels only; all features recomputed.','model_selection':'Fixed configurations and test threshold; no test-set parameter tuning. Reduced Logistic Regression deployed after exploratory, unlabelled path/scheme sensitivity probes exposed shortcuts in the full model. All three test results are exploratory comparisons, not a blind confirmatory evaluation. Validation set reported separately.'},
        'positive_class':'phishing','confusion_matrix_order':'rows=true [legitimate, phishing], columns=predicted [legitimate, phishing]','binary_threshold':0.5,
        'models':experiments,'deployed_model':experiments[2]['name'],'feature_count':len(deployed_columns),'extracted_feature_count':len(FEATURES),'features':[{'name':FEATURES[i][0],'label':FEATURES[i][1]} for i in deployed_columns],
        'stress_probes':probes,'stress_note':'Illustrative synthetic, unlabelled strings on reserved example domains. Shows path/scheme sensitivity, not detection accuracy.',
        'limitations':['Single historical dataset; domain-disjoint holdout is not temporal or external validation.','PhiUSIIL includes collection bias, including benign root-page URLs versus phishing paths; lexical length/shape may exploit this.','A high offline score does not establish real-world safety. HTTPS and short URLs do not prove legitimacy.','Model scores are uncalibrated and display bands are illustrative. Low-score URLs can still be malicious.','ASCII-only parser excludes credentials, IPv6 and unsupported input; excluded row counts are reported.','Feature contributions explain the linear model, not why a website is genuinely malicious.'],
        'environment':{'python':platform.python_version(),'sklearn':sklearn.__version__,'numpy':np.__version__,'platform':platform.platform(),'machine':platform.machine()},
        'hyperparameters':{'logistic_regression':{'C':1.0,'solver':'lbfgs','max_iter':1500},'random_forest':{'n_estimators':100,'max_depth':14,'min_samples_leaf':10,'random_state':42}}}
    (out/'metrics.json').write_text(json.dumps(metrics,indent=2))
    # No live URLs in parity fixtures: reserved domains plus boundary cases only.
    fixture_inputs=['example.com','HTTPS://EXAMPLE.COM:443','https://example.com/hello%20world?q=a&b=2#section','http://192.0.2.1:8080/login','https://xn--bcher-kva.example/','https://a-b12.example.co.uk/verify/account?x=1','https://example.com.','https://example.com:80/','https://EXAMPLE.COM/a//b/','https://example.com/path?','https://example.com/path#']
    fixtures=[]
    for raw in fixture_inputs:
        u,f=extract_features(raw);fixtures.append({'input':raw,'normalizedUrl':u['normalizedUrl'],'features':f,'probability':float(final.predict_proba(scaler.transform([f])[:,deployed_columns])[0,1])})
    (out.parent.parent/'tests'/'model_fixtures.json').write_text(json.dumps(fixtures,indent=2))
    Path(out.parent.parent/'ml'/'split_manifest.json').write_text(json.dumps({'dataset_sha256':metrics['dataset']['csv_sha256'],'train_indices_sha256':hashlib.sha256(tr.tobytes()).hexdigest(),'validation_indices_sha256':hashlib.sha256(va.tobytes()).hexdigest(),'test_indices_sha256':hashlib.sha256(te.tobytes()).hexdigest(),'registered_domain_overlap':0},indent=2))
    notes=Path(__file__).resolve().parents[2]/'linklens_ml_notes.txt'
    notes.write_text(json.dumps(metrics,indent=2))
    print('Saved model, metrics, fixtures and notes.',flush=True)

if __name__=='__main__':main()
