import type { RichTopic, SkillContent } from '../skill-content';

function topic(id: string, text: string, detail: string, example: string): RichTopic {
  return { id, text, detail, example };
}

export const cloudLessons: Record<string, SkillContent> = {
  'linux-cli': {
    realWorld: 'A local API starts but the smoke test fails. Work out whether the process is listening, whether the route responds and what the logs recorded.',
    takeaways: ['Check the listener before blaming the network.', 'Use timeouts in unattended scripts.', 'Capture exit codes alongside output.'],
    topics: [
      topic('local-listener', 'Find the listening process', 'On Linux, inspect the listening TCP socket for your lab port. An empty result points you towards startup logs before you investigate HTTP.',
        'ss -ltnp "sport = :8080"\nps -p "$api_pid" -o pid,etime,comm'),
      topic('shell-health', 'Fail on a bad response', 'curl can complete a transfer even when the server returns an error. Capture the status, bound the wait and require exactly 200.',
        'code=$(curl -sS --max-time 3 -o /dev/null -w "%{http_code}" http://127.0.0.1:8080/health) || exit 1\ntest "$code" = 200 || exit 1'),
      topic('log-counts', 'Count responses by status', 'Use jq to extract a field from each JSON log line. Sort first because uniq combines only adjacent matches.',
        'jq -r \'select(.route == "/parcels/:id") | .status\' lab.jsonl | sort | uniq -c\n# 95 200\n#  5 503'),
      topic('script-permissions', 'Make a check executable', 'Inspect the owner and permission bits on your own script. Grant the owner execute permission and verify the result.',
        'ls -l ./check.sh\nchmod u+x ./check.sh\n./check.sh\necho "$?"'),
      topic('worked-practice', 'Worked practice · Diagnose a local health check',
        'The process is up, but the smoke test fails. Separate "not listening", "listening but not 200" and "200 with failing logs" using local commands only.',
        `Task
A lab API should serve GET /health on 127.0.0.1:8080. The overnight check failed. Find which layer broke.

Sample input
Case A: nothing bound to port 8080
Case B: server listens, /health returns 503
Case C: /health returns 200, JSON logs show 5 of 100 parcel lookups as 503

Worked solution
ss -ltnp "sport = :8080"     # or lsof -nP -iTCP:8080 -sTCP:LISTEN on macOS
curl -sS --max-time 3 -o /dev/null -w "%{http_code}" http://127.0.0.1:8080/health
jq -r 'select(.route == "/parcels/:id") | .status' lab.jsonl | sort | uniq -c

Expected output
A: empty listener list. Read startup logs. Do not blame DNS yet.
B: listener present, HTTP 503. The process is up and not ready.
C: HTTP 200, uniq -c shows 95 × 200 and 5 × 503. Health is not the user route.

Subtle failure
curl -f is omitted and the script treats any completed transfer as success. Case B looks green because curl exited 0 after receiving 503.

Check the fix
Require HTTP 200 and a 3-second timeout. Re-run all three cases. Case C still needs the log count even after /health is 200.

Portfolio artefact
The three command transcripts, the log counts, and check.sh with the captured exit code.

Trade-off
A process check is fast and misses a live 503. An HTTP check is closer to the user and still misses a healthy /health with a broken lookup route. Use both, then the route the user hits.`),
    ],
  },
  docker: {
    realWorld: 'A release works on the build machine but fails on a reviewer’s laptop. Trace the files, user, ports and image ID that actually shipped.',
    takeaways: ['Separate build inputs from runtime files.', 'Inspect the running user and image ID.', 'Choose which data survives replacement.'],
    topics: [
      topic('multi-stage', 'Keep build tools out of runtime', 'For a pure Go service, compile a static binary in a builder stage and copy just that file into an empty image. The lab app must listen on port 8080 and need no external files.',
        'FROM golang:1.26 AS build\nWORKDIR /src\nCOPY go.mod main.go ./\nRUN CGO_ENABLED=0 go build -o /parcel .\nFROM scratch\nCOPY --from=build /parcel /parcel\nUSER 10001:10001\nENTRYPOINT ["/parcel"]'),
      topic('inspect-image', 'Check what started', 'A tag can point to a different build later. Record the actual image ID and configured user, then inspect logs without assuming a shell exists inside the image.',
        'docker build -t parcel:v1 .\ndocker run -d --name parcel-lab -p 127.0.0.1:8080:8080 parcel:v1\ndocker inspect -f "{{.Image}} {{.Config.User}}" parcel-lab\ndocker logs --tail 20 parcel-lab'),
      topic('compose-boundary', 'Separate service and host ports', 'Compose services on the same network can use service names. Give Prometheus a named volume for history and mount its configuration read-only.',
        'Target from Prometheus → api:8080\nTarget from laptop → 127.0.0.1:8080\nVolumes → metrics:/prometheus and ./prometheus.yml:/etc/prometheus/prometheus.yml:ro'),
    ],
  },
  'ci-cd': {
    realWorld: 'A team wants to review a change without publishing an image or handing deployment credentials to the test job.',
    takeaways: ['Make a failed test stop the build.', 'Minimise workflow permissions.', 'Track a release by its immutable identity.'],
    topics: [
      topic('local-gate', 'Reproduce CI locally', 'Keep checks in a versioned script that both a reviewer and the workflow can run. Chain commands so a failed test prevents the image build.',
        'go vet ./... &&\n  go test ./... &&\n  docker build -t "parcel:$(git rev-parse --short HEAD)" .'),
      topic('workflow-access', 'Limit the test job', 'Start a pull request workflow with read access to repository contents. After checkout and tool setup, call the local script. No registry or cloud credentials are needed.',
        'on: [pull_request]\npermissions:\n  contents: read\n# After checkout and setup in jobs.check.steps\n# - run: ./ci.sh'),
      topic('release-dependency', 'Order the jobs', 'A job that needs a successful check can reuse its tested artefact. Separate the decision to promote a build from the work of compiling it.',
        'jobs.build.needs → check\nRelease record → commit, image digest, test result, previous digest\nFailed check → build skipped'),
    ],
  },
  kubernetes: {
    realWorld: 'A new parcel API pod is running but requests still reach the previous version. Follow the rollout and inspect readiness before changing the replica count.',
    takeaways: ['Name the local context explicitly.', 'Match selectors to pod labels.', 'Separate readiness from liveness.'],
    topics: [
      topic('lab-context', 'Load a local image', 'Create an isolated Minikube profile and load the local image into it. Use the matching kubectl context on each command and set imagePullPolicy to IfNotPresent.',
        'minikube start -p parcel-lab\nminikube -p parcel-lab image load parcel:v1\nkubectl --context parcel-lab get nodes'),
      topic('service-selector', 'Trace a Service', 'The Service selects pods by label and forwards to the target port. Inspect the endpoints and their ready conditions to verify the match.',
        'kubectl --context parcel-lab get pods -l app=parcel --show-labels\nkubectl --context parcel-lab get endpointslices -l kubernetes.io/service-name=parcel -o yaml'),
      topic('probe-choice', 'Choose the right probe', 'A failing readiness probe removes a pod from normal Service traffic. Repeated liveness failures can restart its container, so avoid tying liveness to a shared dependency.',
        'readinessProbe:\n  httpGet:\n    path: /health\n    port: 8080\n  periodSeconds: 5\n  failureThreshold: 2'),
      topic('rollout-undo', 'Recover a lab revision', 'Review the history of your local Deployment first. Undo the lab change only when the previous revision is known to work, then check the application response too.',
        'kubectl --context parcel-lab rollout history deployment/parcel\nkubectl --context parcel-lab rollout undo deployment/parcel\nkubectl --context parcel-lab rollout status deployment/parcel --timeout=90s'),
      topic('worked-practice', 'Worked practice · Keep traffic off an unready pod',
        'A new revision is Running and returns 503 on /health. Readiness should keep it out of Service endpoints. Liveness is a different decision. Source: Kubernetes probe docs. Practise with a local ready-set fixture if Minikube is unavailable; do not touch a shared cluster.',
        `Task
Two v1 pods are ready. A v2 pod starts, stays Running, and fails readiness. Sample reads through the Service must still succeed. Then roll back.

Sample input
v1-a ready 200
v1-b ready 200
v2-a running, /health 503
Service selector app=parcel

Worked solution
Set a readinessProbe on /health. With default Service settings, the v2 endpoint can remain in an EndpointSlice with ready=false. Normal Service traffic skips it. Failing readiness alone does not restart the container.
livenessProbe failures can restart the container. Do not point liveness at a shared database blip.
In the local lab, confirm the previous revision is v1 before undoing the rollout.
kubectl --context parcel-lab rollout history deployment/parcel
kubectl --context parcel-lab rollout undo deployment/parcel
kubectl --context parcel-lab rollout status deployment/parcel --timeout=60s

Expected output
Ready endpoints: v1-a, v1-b only
Sample reads: 200 from v1
After undo: two ready pods, /version v1

Subtle failure
The probe is configured as livenessProbe on /health. The kubelet restarts v2 in a loop. If maxUnavailable allows v1 to disappear, reads fail even though v2 never served traffic.

Check the fix
List EndpointSlices and ready conditions. Send 20 sample reads during the bad revision. After undo, confirm /version is v1 and reads still return 200.

Portfolio artefact
The probe YAML, endpoint listing, read counts, and the undo command with the lab context name.

Trade-off
A combined /health liveness+readiness check is short and restarts pods for temporary unreadiness. Split probes keep traffic away without killing a process that is still starting.`),
    ],
  },
  'aws-fundamentals': {
    realWorld: 'A design review asks how a parcel API could run in AWS. Prepare a paper design and cost assumptions without provisioning resources.',
    takeaways: ['Draw one request from client to database.', 'Separate network reachability from IAM permissions.', 'Include idle costs in the estimate.'],
    topics: [
      topic('aws-request', 'Draw the network route', 'Place a public Application Load Balancer in front of private compute. Allow traffic to each following tier only from the previous security group.',
        'HTTPS 443 → load balancer\nTCP 8080 → EC2 application\nTCP 5432 → private RDS PostgreSQL'),
      topic('aws-identity', 'Describe a workload role', 'For a service that reads demonstration parcel labels from S3, write a permissions table first. The instance role can supply temporary credentials without keys in the image.',
        'Allow → s3:GetObject on arn:aws:s3:::example-parcel-lab/labels/*\nNo need for → listing every bucket or deleting objects'),
      topic('aws-budget', 'Estimate a quiet month', 'Separate usage-based charges from resources billed while idle. Compare two designs in the same region and currency using clearly labelled assumptions.',
        '30 days × 24 hours × 2 instances = 1,440 instance-hours\nAdd database hours, storage, load balancer, network transfer and log ingestion.'),
      topic('aws-alarms', 'Identify an actionable alarm', 'Compare target errors at the load balancer with application logs. A count needs the matching request volume to show how many people might be affected.',
        '5 target errors / 100 requests = 5%\n5 target errors / 10,000 requests = 0.05%'),
      topic('worked-practice', 'Worked practice · Least-privilege label reads',
        'Write a local IAM-style policy for a parcel API that only reads label objects. Evaluate allow and deny with a fixture. Do not create AWS resources or use real credentials. Source: AWS IAM best practices — grant only the permissions required for the task.',
        `Task
The API reads objects under s3://example-parcel-lab/labels/. It must not list every bucket or delete objects.

Sample input
Policy A (too wide):
{"Effect":"Allow","Action":"s3:*","Resource":"*"}
Policy B (least privilege):
{"Effect":"Allow","Action":["s3:GetObject"],"Resource":"arn:aws:s3:::example-parcel-lab/labels/*"}
Requests:
1 GetObject labels/P7.txt
2 ListAllMyBuckets
3 DeleteObject labels/P7.txt
4 GetObject secrets/db.txt

Worked solution
Evaluate action and resource together. Policy B allows request 1 only.
Use a workload role for temporary credentials. Do not put access keys in the image.

Expected output
Policy A: requests 1–4 all allowed
Policy B: 1 allow; 2, 3 and 4 deny

Subtle failure
The resource is arn:aws:s3:::example-parcel-lab/* so GetObject on secrets/db.txt succeeds. The action list looks tight and the resource is still too wide.

Check the fix
Run the four requests against Policy B and the wide-resource variant. Record allow/deny. Confirm no AWS CLI call left the machine.

Portfolio artefact
Both policy JSON files, the four-request table, and a note that this is a paper/local evaluation.

Trade-off
s3:* on * is quick in a lab and fails a design review. Least privilege takes a resource ARN and a short action list. Start wide only while you discover the calls, then cut back before anything is shared.`),
    ],
  },
  terraform: {
    realWorld: 'Practise reviewing a proposed capacity change in an empty local folder. The built-in terraform_data resource records a value without creating any AWS resources.',
    takeaways: ['Validate the input range.', 'Explain every change in the plan.', 'Keep state and saved plans private.'],
    topics: [
      topic('terraform-input', 'Constrain the replica count', 'In main.tf, require a whole number from one to three. Test the boundaries as well as the default.',
        'variable "replicas" {\n  type = number\n  default = 2\n  validation {\n    condition = contains([1, 2, 3], var.replicas)\n    error_message = "Choose 1, 2 or 3 replicas."\n  }\n}'),
      topic('terraform-local', 'Model intent locally', 'With Terraform 1.4 or later, add a built-in resource to the same file. This models a desired value and has no effect on the Kubernetes Deployment.',
        'resource "terraform_data" "parcel" {\n  input = var.replicas\n}\noutput "desired_replicas" {\n  value = terraform_data.parcel.output\n}'),
      topic('terraform-review', 'Review three plans', 'In the isolated folder, check for a single proposed addition. Compare the input for a second valid plan and confirm a zero fails validation. No apply is needed.',
        'terraform init\nterraform fmt\nterraform validate\nterraform plan\nterraform plan -var="replicas=3"\nterraform plan -var="replicas=0"'),
      topic('terraform-state', 'Protect the state file', 'State maps resource addresses to managed objects and can contain sensitive values. Share a redacted change summary and keep the dependency lock file under version control.',
        'Exclude from Git → .terraform/, *.tfstate*, saved plan files and private variable files\nReview in Git → *.tf and .terraform.lock.hcl'),
    ],
  },
  observability: {
    realWorld: 'A health endpoint still returns 200 while parcel lookups fail. Measure the route customers actually use and keep enough information to investigate.',
    takeaways: ['Define the denominator before writing the query.', 'Use low-cardinality labels.', 'Confirm recovery with fresh requests.'],
    topics: [
      topic('signal-choice', 'Link the three signals', 'A metric counts failures over time, a log records an event and a trace shows where a request spent time. Keep unique request IDs in logs or traces.',
        'Metric → parcel_requests_total{status="503"}\nLog → {"request_id":"lab-7","status":503}\nTrace → API 240 ms, including storage 210 ms'),
      topic('scrape-target', 'Verify the scrape', 'Expose the counter at /metrics. Add a job to the Prometheus configuration on the same Compose network and check that up for the job equals 1.',
        'scrape_configs:\n  - job_name: parcel\n    scrape_interval: 5s\n    static_configs:\n      - targets: ["api:8080"]'),
      topic('error-ratio', 'Compare like with like', 'Count only parcel requests in both halves. Use rate on each counter before summing. Initialise the expected status series to zero so a quiet error series exists.',
        'sum(rate(parcel_requests_total{job="parcel",status=~"5.."}[5m]))\n/ sum(rate(parcel_requests_total{job="parcel"}[5m]))'),
      topic('alert-window', 'Verify an alert rule', 'A five-minute rate is a rolling estimate. Compare it with exact batch counts from logs. Treat no traffic separately and require sustained failures before escalating.',
        'Lab rule → ratio above 0.01 for two minutes with at least 50 requests in the window\nNo requests → inspect traffic and scrape health'),
    ],
  },
  'devops-portfolio': {
    realWorld: 'A reviewer has ten minutes to reproduce your incident. Make the start state, recovery decision and limits of the evidence easy to find.',
    takeaways: ['Document a clean start.', 'Capture recovery as well as failure.', 'Distinguish tested infrastructure from a proposed design.'],
    topics: [
      topic('rebuild-guide', 'Write a reproducible README', 'List prerequisites, local context and fixtures. Ask a peer to start from a fresh checkout and record where they need help.',
        'README order → diagram, tool versions, build command, expected /health result, lab teardown\nMark AWS as proposed and Minikube as tested.'),
      topic('runbook-decision', 'Write a decision point', 'Specify when to restore a known version and when to investigate a dependency instead. Pair each action with an observable check.',
        'Only v2 fails → restore v1 in the local profile and replay 100 requests\nBoth versions fail → compare dependency traces before another change'),
      topic('incident-report', 'Write the incident timeline', 'Use UTC timestamps and distinguish symptoms from confirmed causes. State how the recovery time was measured and which test would catch a recurrence.',
        'Example: 01:02 first 503, 01:04 rollback begins, 01:06 replay finishes with 100/100 successes. Recovery took four minutes from the first observed failure.'),
    ],
  },
};
