import * as dotenv from 'dotenv';
import * as fs from 'fs';
import * as path from 'path';
import { logger, logReviewStart, logReviewComplete, logReviewError } from './utils/logger.js';
import { ReviewError, ErrorCodes, formatError } from './utils/error-handler.js';
import { ReportGenerator } from './utils/report-generator.js';
import { CodeReviewOrchestrator } from './orchestrator.js';

// Load environment variables
dotenv.config();

/**
 * Main entry point for the Claude Multi-Agent Code Review System
 * Usage: npm run dev <owner> <repo> <pr-number>
 */
async function main() {
  const startTime = Date.now();
  const [owner, repo, prStr] = process.argv.slice(2);

  try {
    // ==========================================
    // 1. VALIDATE COMMAND LINE ARGUMENTS
    // ==========================================
    if (!owner || !repo || !prStr) {
      console.error('\n❌ Usage: npm run dev <owner> <repo> <pr-number>');
      console.error('\nExample: npm run dev facebook react 12345\n');
      process.exit(1);
    }

    // Convert and validate PR number
    const prNumber = parseInt(prStr, 10);
    if (isNaN(prNumber) || prNumber <= 0 || !Number.isInteger(prNumber)) {
      console.error(`\n❌ Error: PR number must be a valid positive integer, got "${prStr}"\n`);
      process.exit(1);
    }

    logger.info('CLI arguments validated', { owner, repo, prNumber });

    // ==========================================
    // 2. VALIDATE AUTHENTICATION
    // ==========================================
    const hasAnthropicAPI = !!process.env.ANTHROPIC_API_KEY;
    const hasAWSBedrock =
      !!process.env.AWS_ACCESS_KEY_ID &&
      !!process.env.AWS_SECRET_ACCESS_KEY;

    if (!hasAnthropicAPI && !hasAWSBedrock) {
      console.error('\n❌ Authentication Error: Missing credentials\n');
      console.error('Please configure ONE of the following:\n');
      console.error('Option 1: Anthropic API');
      console.error('  - Set ANTHROPIC_API_KEY in .env or environment\n');
      console.error('Option 2: AWS Bedrock');
      console.error('  - Set AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY');
      console.error('  - Set AWS_REGION (e.g., us-east-1)\n');
      process.exit(1);
    }

    if (hasAWSBedrock) {
      if (!process.env.AWS_REGION) {
        console.error('\n❌ AWS Bedrock Error: AWS_REGION is required\n');
        process.exit(1);
      }
      logger.info('🔐 Using AWS Bedrock authentication', {
        region: process.env.AWS_REGION
      });
      console.log('🔐 Using AWS Bedrock authentication');
    } else {
      logger.info('🔐 Using Anthropic API authentication');
      console.log('🔐 Using Anthropic API authentication');
    }

    // ==========================================
    // 3. VALIDATE ANTHROPIC_MODEL
    // ==========================================
    const model = process.env.ANTHROPIC_MODEL;
    if (!model) {
      console.error('\n❌ Configuration Error: ANTHROPIC_MODEL is required\n');
      console.error('Add to .env file:');
      console.error('  ANTHROPIC_MODEL=claude-sonnet-4-5-20250929\n');
      console.error('Or for AWS Bedrock:');
      console.error('  ANTHROPIC_MODEL=us.anthropic.claude-sonnet-4-5-20250929-v1:0\n');
      process.exit(1);
    }

    logger.info('Model configured', { model });
    console.log(`📦 Model: ${model}`);

    // ==========================================
    // 4. VALIDATE PROJECT_ROOT
    // ==========================================
    const projectRoot = process.env.PROJECT_ROOT;
    if (!projectRoot) {
      console.error('\n❌ Configuration Error: PROJECT_ROOT is required\n');
      console.error('Add to .env file:');
      console.error('  PROJECT_ROOT=/path/to/project/starter\n');
      process.exit(1);
    }

    if (!fs.existsSync(projectRoot)) {
      console.error(`\n❌ Configuration Error: PROJECT_ROOT does not exist: ${projectRoot}\n`);
      process.exit(1);
    }

    if (!fs.existsSync(path.join(projectRoot, '.claude', 'skills'))) {
      console.error(`\n❌ Configuration Error: .claude/skills directory not found in PROJECT_ROOT\n`);
      process.exit(1);
    }

    logger.info('Project root validated', { projectRoot });

    // ==========================================
    // 5. LOG REVIEW START
    // ==========================================
    logReviewStart(owner, repo, prNumber);
    console.log(`\n🔍 Starting code review for ${owner}/${repo}#${prNumber}...\n`);

    // ==========================================
    // 6. CREATE ORCHESTRATOR & RUN REVIEW
    // ==========================================
    logger.info('Running pull request review', { owner, repo, prNumber });

    const orchestrator = new CodeReviewOrchestrator({
      agentTimeoutMs: 60000,
      maxConcurrentFiles: 5
    });

    const report = await orchestrator.reviewPullRequest(owner, repo, prNumber);

    // ==========================================
    // 7. GENERATE & SAVE REPORTS
    // ==========================================
    const generator = new ReportGenerator();
    const timestamp = new Date().toISOString().split('T')[0];
    const reportPrefix = `review-${owner}-${repo}-${prNumber}-${timestamp}`;
    const reportsDir = path.join(process.cwd(), 'reports');

    // Ensure reports directory exists
    if (!fs.existsSync(reportsDir)) {
      fs.mkdirSync(reportsDir, { recursive: true });
    }

    // Generate and save reports in all formats
    const markdown = generator.generateMarkdownReport(report);
    const html = generator.generateHTMLReport(report);
    const json = generator.generateJSONReport(report);

    const mdPath = path.join(reportsDir, `${reportPrefix}.md`);
    const htmlPath = path.join(reportsDir, `${reportPrefix}.html`);
    const jsonPath = path.join(reportsDir, `${reportPrefix}.json`);

    fs.writeFileSync(mdPath, markdown, 'utf-8');
    fs.writeFileSync(htmlPath, html, 'utf-8');
    fs.writeFileSync(jsonPath, json, 'utf-8');

    logger.info('Reports generated and saved', {
      mdPath,
      htmlPath,
      jsonPath
    });

    // ==========================================
    // 8. LOG SUCCESS & DISPLAY SUMMARY
    // ==========================================
    const duration = Date.now() - startTime;
    logReviewComplete(owner, repo, prNumber, report.summary.overallScore, duration);

    console.log('\n✅ Code review completed successfully!\n');
    console.log('📊 Summary:');
    console.log(`   Overall Score: ${report.summary.overallScore}/100`);
    console.log(`   Files Reviewed: ${report.summary.totalFiles}`);
    console.log(`   Critical Issues: ${report.summary.criticalIssues}`);
    console.log(`   High Priority Tests: ${report.summary.highPriorityTests}`);
    console.log(`   Refactoring Opportunities: ${report.summary.refactoringOpportunities}`);
    console.log(`\n📁 Reports saved:`);
    console.log(`   📄 Markdown: ${mdPath}`);
    console.log(`   🌐 HTML:     ${htmlPath}`);
    console.log(`   📋 JSON:     ${jsonPath}`);
    console.log(`\n⏱️  Duration: ${duration}ms\n`);
  } catch (error) {
    // ==========================================
    // ERROR HANDLING
    // ==========================================
    const duration = Date.now() - startTime;
    logReviewError(owner || 'unknown', repo || 'unknown', parseInt(prStr || '0'), error as Error);

    console.error('\n❌ Error:', formatError(error));

    if (error instanceof ReviewError) {
      console.error(`   Code: ${error.code}`);
      if (error.metadata) {
        console.error(`   Details: ${JSON.stringify(error.metadata)}`);
      }
    }

    console.error(`\n⏱️  Duration: ${duration}ms\n`);
    process.exit(1);
  }
}

main();
