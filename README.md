# Playwright insurance lab

The app estimates a monthly auto insurance premium using sample rates. Liability starts at $65 and comprehensive at $105. Drivers aged 18–24 add $30, and each claim adds $20. The form accepts whole-number ages from 18 through 85.

## First local run

From the repository root in PowerShell, run the following commands. Use `npm.cmd` and `npx.cmd` to invoke the Windows launchers directly.

```powershell
node --version
git --version
npm.cmd ci
npx.cmd playwright install chromium
npm.cmd run test:smoke
npm.cmd test
npm.cmd run report
```

Use Node.js 24 to match GitHub Actions. The smoke command should pass **2 tests**. The full suite should pass **7 tests**, including the smoke tests and four rows from the scenario outline. Each run generates the Playwright specs from `features/quote.feature`, starts its own app server on port 4173, and runs Chromium headless. The report command serves the latest HTML report. Press Ctrl+C to stop serving it.

To try the form yourself, run `npm.cmd start` and open `http://127.0.0.1:3000`. Try age 24 with comprehensive coverage and two claims for a $175.00 monthly quote.

## First GitHub Actions run

1. On GitHub, create a **private** repository named `playwright-insurance-lab`. Leave it empty so you can push the existing local history. Copy its HTTPS clone URL. [Create a GitHub repository](https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-new-repository)
2. From the lab folder, commit the workflow and README if they are still uncommitted. If `origin` already exists, including when it points to `YOUR_CLONE_URL`, use `git remote set-url` with the actual HTTPS URL. For a checkout without `origin`, use `git remote add origin` with that URL. Push `main` and make it the GitHub default branch.

   ```powershell
   git add .github/workflows/playwright.yml README.md
   git commit -m "Run the Playwright lab in GitHub Actions"
   git remote set-url origin 'PASTE_ACTUAL_HTTPS_URL_HERE'
   git push -u origin main
   ```

3. On GitHub, open **Actions → Playwright → Run workflow**, choose `main` and `smoke`, then select **Run workflow**. Expect 2 passes. Run it again with `regression` for all 7 tests. Nightly regression runs on the default branch at 07:00 UTC (2:00 a.m. EST or 3:00 a.m. EDT). [Manual workflows](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/manually-run-a-workflow) · [Schedule events](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule)

## Practice a failing pull request

1. With the workflow on `main`, run `git switch main` and `git pull --ff-only`. Create a branch with `git switch -c demo/failing-smoke`.
2. In `features/quote.feature`, change only the first smoke scenario's expected premium from `$65.00` to `$66.00`. Keep the change in the assertion. The app should still return `$65.00`.

   ```powershell
   git add features/quote.feature
   git commit -m "Demonstrate a failing smoke assertion"
   git push -u origin demo/failing-smoke
   ```

3. On GitHub, open a PR with **base** `main` and **compare** `demo/failing-smoke`. Wait for **Playwright / Chromium tests** to fail in **Checks**. Open the failed run and download **playwright** from **Artifacts** on the run summary. [Download workflow artifacts](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/download-workflow-artifacts)
4. Extract the artifact. From the lab folder, serve its HTML report with `npx.cmd playwright show-report 'C:\path\to\extracted\playwright-report'`. Click the failed liability quote scenario, then open its trace from **Traces**. Select the failed assertion to see the expected `$66.00` and the actual `$65.00`. You can also open the raw ZIP using `npx.cmd playwright show-trace 'C:\path\to\extracted\test-results\<failed-test>\trace.zip'`. The artifact also contains JUnit XML and failure screenshots. [Playwright Trace Viewer](https://playwright.dev/docs/trace-viewer)
5. Restore the expected premium to `$65.00` and push the fix to the same branch. The open PR automatically gets a fresh smoke run. Confirm both tests pass. The original failed run and its artifact remain available for 14 days, subject to the repository's retention policy.

   ```powershell
   git add features/quote.feature
   git commit -m "Restore the correct liability premium expectation"
   git push
   ```

## Azure Pipelines alternative

1. Create an empty GitHub or Azure Repos Git repository. From the lab folder, commit the files and push to `main`, which the YAML uses for PRs and nightly runs. Replace the placeholder with your repository's clone URL.

   ```powershell
   git add .
   git commit -m "Set up Playwright insurance lab"
   git branch -M main
   git remote add origin '<your-repository-clone-url>'
   git push -u origin main
   ```

2. In **Pipelines → New pipeline**, select your repository and choose **Existing Azure Pipelines YAML file** with `/azure-pipelines.yml`. Save the pipeline and choose **Run pipeline**. Select `main` and leave **Test suite for manual runs** set to `smoke`. Expect 2 tests in the run's **Tests** tab.
3. Run again with the manual parameter set to `regression` to exercise the same full suite as the nightly job. Expect 7 tests. The schedule runs daily at 07:00 UTC (2:00 a.m. EST or 3:00 a.m. EDT), even when the branch has no new commits. [Azure schedule documentation](https://learn.microsoft.com/en-us/azure/devops/pipelines/process/scheduled-triggers?view=azure-devops)
4. Open a test PR targeting `main`. On GitHub, the YAML PR trigger queues the smoke suite. On Azure Repos Git, first open the `main` branch policies, add this pipeline under **Build validation**, and set the trigger to **Automatic** and the policy requirement to **Required**. [GitHub PR triggers](https://learn.microsoft.com/en-us/azure/devops/pipelines/repos/github?view=azure-devops) · [Azure Repos build validation](https://learn.microsoft.com/en-us/azure/devops/pipelines/repos/azure-repos-git)

### Azure reports and failure traces

From the Azure run summary, download and extract the **playwright** artifact. Keep the report folder intact. From your local checkout, use the following commands to serve the extracted report or open a failed test's trace ZIP from the extracted `test-results` directory.

```powershell
npx.cmd playwright show-report 'C:\path\to\playwright\playwright-report'
npx.cmd playwright show-trace 'C:\path\to\playwright\test-results\<failed-test>\trace.zip'
```

Run these commands separately because the report server stays open. The artifact includes the HTML report, JUnit XML, and any traces and screenshots captured for failed tests. [Playwright Trace Viewer](https://playwright.dev/docs/trace-viewer)

To practice the failure workflow locally, temporarily change the first expected premium in `features/quote.feature` from `$65.00` to `$66.00`. Run `npm.cmd run test:smoke`, then open the report to inspect the failed assertion and its trace. Restore `$65.00` and rerun smoke to confirm the suite passes.

## Deploy with GitHub Actions

Lint, unit tests, integration tests, and the image build run in parallel. On `main`, staging waits for all four jobs, then the Playwright regression job tests the deployed image over SSH. Once regression passes, the approval job opens an issue assigned to `mazewde13-max`. Comment exactly `/approve` on that issue within 60 minutes to promote the same image digest to production. A new run on `main` cancels the previous run's pending approval.

| Environment | Compose container | Server port | Local URL through SSH |
| --- | --- | --- | --- |
| Staging | `insurance-lab-staging-app-1` | 5251 | http://localhost:5251/ |
| Production | `insurance-lab-prod-app-1` | 5252 | http://localhost:5252/ |

Both ports are bound to the server's loopback interface. Use the host and user from the matching GitHub environment and a local authorized SSH key. For example, to open production from PowerShell:

```powershell
ssh -NT -o ExitOnForwardFailure=yes -o IdentitiesOnly=yes -o StrictHostKeyChecking=yes -i "$env:USERPROFILE\.ssh\cicd-demo-production" -L 127.0.0.1:5252:127.0.0.1:5252 DEPLOY_USER@DEPLOY_HOST
```

For staging, use port 5251 on both ends, the staging host and user, and the staging SSH key. Each GitHub environment supplies `DEPLOY_HOST`, `DEPLOY_USER`, `DEPLOY_KNOWN_HOSTS`, and the `DEPLOY_KEY` secret.
