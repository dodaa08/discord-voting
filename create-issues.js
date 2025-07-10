#!/usr/bin/env node

const fs = require('fs');
const { execSync } = require('child_process');

// Read the notes file
const notesContent = fs.readFileSync('notes', 'utf8');

// Standard GitHub labels that usually exist
const STANDARD_LABELS = ['bug', 'enhancement', 'documentation', 'duplicate', 'good first issue', 'help wanted', 'invalid', 'question', 'wontfix'];

// Define custom labels with colors
const CUSTOM_LABELS = {
  'home-page': { color: '0075ca', description: 'Issues related to the home page' },
  'profile-page': { color: 'a2eeef', description: 'Issues related to the profile page' },
  'create-page': { color: '7057ff', description: 'Issues related to the create page' },
  'token-page': { color: 'f9d0c4', description: 'Issues related to the token page' },
  'rankings-page': { color: 'c5f015', description: 'Issues related to the rankings page' },
  'frontend': { color: 'ff6b6b', description: 'Frontend related issues' },
  'backend': { color: '4ecdc4', description: 'Backend related issues' },
  'ui': { color: 'ffe66d', description: 'User interface related issues' },
  'api': { color: '45b7d1', description: 'API related issues' },
  'watchlist': { color: 'ff8b94', description: 'Watchlist feature related' },
  'trading': { color: '96ceb4', description: 'Trading functionality related' },
  'portfolio': { color: 'feca57', description: 'Portfolio related features' },
  'airdrop': { color: 'ff9ff3', description: 'Airdrop functionality' },
  'cleanup': { color: 'd1d1d1', description: 'Code cleanup and refactoring' },
  'refactor': { color: 'bfbfbf', description: 'Code refactoring needed' },
  'high-priority': { color: 'b60205', description: 'High priority issues' }
};

// Parse the notes and extract tasks
function parseNotesToIssues(content) {
  const lines = content.split('\n');
  const issues = [];
  let currentSection = 'General';
  let priority = 'medium';
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();
    
    // Skip empty lines
    if (!trimmed) continue;
    
    // Detect section headers
    if (trimmed.match(/^(.*Page|.*Cleanup.*|Everywhere|Rankings Page)/i) && trimmed.includes('-')) {
      currentSection = trimmed.replace(/[:-]/g, '').trim();
      priority = trimmed.toLowerCase().includes('cleanup') ? 'low' : 'medium';
      continue;
    }
    
    // Handle standalone section headers without dashes
    if (trimmed.match(/^(Home Page|Profile page|Create page|Token Page|Rankings Page|Code Cleanup and Efficiency)$/i)) {
      currentSection = trimmed;
      priority = trimmed.toLowerCase().includes('cleanup') ? 'low' : 'medium';
      continue;
    }
    
    // Parse individual tasks (lines starting with *)
    if (trimmed.startsWith('*')) {
      let task = trimmed.substring(1).trim();
      let fullDescription = task;
      
      // Look ahead for continuation lines
      let j = i + 1;
      while (j < lines.length) {
        const nextLine = lines[j].trim();
        if (!nextLine || nextLine.startsWith('*') || nextLine.match(/^(.*Page|.*Cleanup.*)/i)) {
          break;
        }
        if (nextLine && !nextLine.includes('Page') && !nextLine.includes('-')) {
          fullDescription += '\n' + nextLine;
          j++;
        } else {
          break;
        }
      }
      i = j - 1; // Skip the lines we've already processed
      
      if (task.length > 10) { // Filter out very short tasks
        const title = createMeaningfulTitle(task, currentSection);
        issues.push({
          title: title,
          description: fullDescription,
          section: currentSection,
          priority: priority,
          labels: getLabels(currentSection, task)
        });
      }
    }
  }
  
  return issues;
}

function createMeaningfulTitle(task, section) {
  // Create more meaningful titles based on the task content
  const lowerTask = task.toLowerCase();
  
  if (lowerTask.includes('fix')) {
    return `Fix: ${task.substring(0, 60)}`;
  }
  if (lowerTask.includes('add') && !lowerTask.includes('address')) {
    return `Feature: ${task.substring(0, 60)}`;
  }
  if (lowerTask.includes('use') && (lowerTask.includes('backend') || lowerTask.includes('data'))) {
    return `Integration: ${task.substring(0, 60)}`;
  }
  if (lowerTask.includes('watchlist')) {
    return `Watchlist: ${task.substring(0, 60)}`;
  }
  if (lowerTask.includes('redirect')) {
    return `Navigation: ${task.substring(0, 60)}`;
  }
  if (lowerTask.includes('localstorage')) {
    return `Storage: ${task.substring(0, 60)}`;
  }
  if (lowerTask.includes('ui') || lowerTask.includes('component')) {
    return `UI: ${task.substring(0, 60)}`;
  }
  if (lowerTask.includes('remove') || lowerTask.includes('clean')) {
    return `Cleanup: ${task.substring(0, 60)}`;
  }
  if (lowerTask.includes('sort') || lowerTask.includes('filter')) {
    return `Feature: ${task.substring(0, 60)}`;
  }
  if (lowerTask.includes('error') || lowerTask.includes('handle')) {
    return `Bug: ${task.substring(0, 60)}`;
  }
  
  // Default to section-based prefix
  const sectionPrefix = section.includes('Page') ? section.replace(' Page', '') : 'General';
  return `${sectionPrefix}: ${task.substring(0, 50)}`;
}

function getLabels(section, task) {
  const labels = ['enhancement'];
  
  // Add section-based labels
  const sectionLower = section.toLowerCase();
  if (sectionLower.includes('home')) labels.push('home-page');
  if (sectionLower.includes('create')) labels.push('create-page');
  if (sectionLower.includes('profile')) labels.push('profile-page');
  if (sectionLower.includes('token')) labels.push('token-page');
  if (sectionLower.includes('ranking')) labels.push('rankings-page');
  if (sectionLower.includes('cleanup')) labels.push('refactor', 'cleanup');
  
  // Add task-based labels
  const taskLower = task.toLowerCase();
  if (taskLower.includes('fix') || taskLower.includes('error') || taskLower.includes('bug')) {
    labels.splice(0, 1); // Remove 'enhancement'
    labels.push('bug');
    if (taskLower.includes('error')) labels.push('high-priority');
  }
  if (taskLower.includes('ui') || taskLower.includes('ux') || taskLower.includes('component')) {
    labels.push('frontend', 'ui');
  }
  if (taskLower.includes('backend') || taskLower.includes('api') || taskLower.includes('database')) {
    labels.push('backend', 'api');
  }
  if (taskLower.includes('watchlist')) {
    labels.push('watchlist');
  }
  if (taskLower.includes('localstorage') || taskLower.includes('redirect') || taskLower.includes('navigation')) {
    labels.push('frontend');
  }
  if (taskLower.includes('airdrop')) {
    labels.push('airdrop');
  }
  if (taskLower.includes('portfolio') || taskLower.includes('value')) {
    labels.push('portfolio');
  }
  if (taskLower.includes('trade') || taskLower.includes('buy') || taskLower.includes('sell')) {
    labels.push('trading');
  }
  
  return labels;
}

function createLabel(labelName) {
  const labelConfig = CUSTOM_LABELS[labelName];
  if (!labelConfig) return false;
  
  try {
    const command = `gh label create "${labelName}" --color "${labelConfig.color}" --description "${labelConfig.description}"`;
    execSync(command, { stdio: 'ignore' });
    console.log(`✅ Created label: ${labelName}`);
    return true;
  } catch (error) {
    // Label might already exist or there might be another issue
    console.log(`ℹ️  Label '${labelName}' might already exist or couldn't be created`);
    return false;
  }
}

function ensureLabelsExist(allLabels) {
  console.log('🏷️  Checking and creating missing labels...\n');
  
  const uniqueLabels = [...new Set(allLabels)];
  const customLabelsToCreate = uniqueLabels.filter(label => 
    !STANDARD_LABELS.includes(label) && CUSTOM_LABELS[label]
  );
  
  if (customLabelsToCreate.length > 0) {
    console.log(`Creating ${customLabelsToCreate.length} custom labels:`);
    customLabelsToCreate.forEach(createLabel);
    console.log('');
  }
}

function createGitHubIssue(issue) {
  const title = issue.title.replace(/"/g, '\\"');
  const body = `## Description\n${issue.description}\n\n## Section\n${issue.section}\n\n## Priority\n${issue.priority}`;
  
  // Filter labels to only include ones that exist or are standard
  const validLabels = issue.labels.filter(label => 
    STANDARD_LABELS.includes(label) || CUSTOM_LABELS[label]
  );
  
  const labels = validLabels.join(',');
  
  try {
    const command = labels ? 
      `gh issue create --title "${title}" --body "${body}" --label "${labels}"` :
      `gh issue create --title "${title}" --body "${body}"`;
    
    console.log(`Creating issue: ${title}`);
    execSync(command, { stdio: 'inherit' });
    console.log(`✅ Created: ${title}\n`);
  } catch (error) {
    console.error(`❌ Failed to create issue: ${title}`);
    console.error(`Error: ${error.message}\n`);
  }
}

function main() {
  console.log('🚀 Starting GitHub Issues Creation from notes...\n');
  
  // Check if GitHub CLI is installed
  try {
    execSync('gh --version', { stdio: 'ignore' });
  } catch (error) {
    console.error('❌ GitHub CLI (gh) is not installed. Please install it first:');
    console.error('brew install gh');
    console.error('or visit: https://cli.github.com/');
    process.exit(1);
  }
  
  // Check if user is authenticated
  try {
    execSync('gh auth status', { stdio: 'ignore' });
  } catch (error) {
    console.error('❌ You are not authenticated with GitHub CLI. Please run:');
    console.error('gh auth login');
    process.exit(1);
  }
  
  const issues = parseNotesToIssues(notesContent);
  
  // Collect all labels that will be used
  const allLabels = issues.flatMap(issue => issue.labels);
  
  // Create missing labels first
  ensureLabelsExist(allLabels);
  
  console.log(`Found ${issues.length} issues to create:\n`);
  
  // Group issues by section for better visualization
  const groupedIssues = {};
  issues.forEach(issue => {
    if (!groupedIssues[issue.section]) {
      groupedIssues[issue.section] = [];
    }
    groupedIssues[issue.section].push(issue);
  });
  
  // Preview issues by section
  Object.keys(groupedIssues).forEach(section => {
    console.log(`\n📁 ${section}:`);
    groupedIssues[section].forEach((issue, index) => {
      console.log(`  ${index + 1}. ${issue.title}`);
      console.log(`     Labels: ${issue.labels.join(', ')}`);
      console.log(`     Priority: ${issue.priority}`);
    });
  });
  
  const readline = require('readline');
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });
  
  rl.question('\nDo you want to create all these issues? (y/N): ', (answer) => {
    rl.close();
    
    if (answer.toLowerCase() === 'y' || answer.toLowerCase() === 'yes') {
      issues.forEach(createGitHubIssue);
      console.log(`\n🎉 Finished creating ${issues.length} GitHub issues!`);
    } else {
      console.log('❌ Cancelled issue creation.');
    }
  });
}

// Handle command line arguments
if (process.argv.includes('--dry-run')) {
  const issues = parseNotesToIssues(notesContent);
  console.log('🔍 Dry run - Issues that would be created:\n');
  
  // Group by section for better visualization
  const groupedIssues = {};
  issues.forEach(issue => {
    if (!groupedIssues[issue.section]) {
      groupedIssues[issue.section] = [];
    }
    groupedIssues[issue.section].push(issue);
  });
  
  Object.keys(groupedIssues).forEach(section => {
    console.log(`\n📁 ${section}:`);
    groupedIssues[section].forEach((issue, index) => {
      console.log(`  ${index + 1}. ${issue.title}`);
      console.log(`     Labels: ${issue.labels.join(', ')}`);
      console.log(`     Description: ${issue.description.substring(0, 100)}${issue.description.length > 100 ? '...' : ''}`);
      console.log(`     Priority: ${issue.priority}`);
    });
  });
  
  console.log(`\nTotal: ${issues.length} issues would be created.`);
} else if (process.argv.includes('--create-labels-only')) {
  // Option to just create labels without creating issues
  console.log('🏷️  Creating labels only...\n');
  const issues = parseNotesToIssues(notesContent);
  const allLabels = issues.flatMap(issue => issue.labels);
  ensureLabelsExist(allLabels);
  console.log('✅ Finished creating labels!');
} else {
  main();
} 