const { execFileSync } = require("child_process");
const fs = require("fs");
const readline = require("readline");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const ask = (question) =>
  new Promise((resolve) => {
    rl.question(question, (answer) => resolve(answer.trim()));
  });

// Runs git with an argument list (no shell), so names, emails and URLs are
// passed through exactly as typed: quotes, spaces or $(...) can't break or
// inject into the command.
function git(args, label) {
  console.log(`\n▶ ${label}`);
  execFileSync("git", args, { stdio: "inherit" });
  console.log(`✓ ${label} completed`);
}

function hasStagedChanges() {
  try {
    execFileSync("git", ["diff", "--cached", "--quiet"], { stdio: "ignore" });
    return false; // exit code 0: index matches HEAD
  } catch {
    return true; // exit code 1: something is staged
  }
}

async function main() {
  try {
    const repoUrl = await ask("GitHub repo URL: ");
    const userName = await ask("Git username: ");
    const userEmail = await ask("Git email: ");
    rl.close();

    if (!repoUrl || !userName || !userEmail) {
      console.error("All fields are required.");
      process.exit(1);
    }

    git(["init"], "Initialize git repository");

    try {
      execFileSync("git", ["remote", "get-url", "origin"], { stdio: "pipe" });
      git(["remote", "set-url", "origin", repoUrl], "Set origin remote URL");
    } catch {
      git(["remote", "add", "origin", repoUrl], "Add origin remote");
    }

    git(["config", "user.name", userName], "Configure git username");
    git(["config", "user.email", userEmail], "Configure git email");

    if (!fs.existsSync("README.md")) {
      fs.writeFileSync("README.md", "# SequenceDP\n", "utf8");
      console.log("✓ Created README.md");
    } else {
      console.log("✓ README.md already exists, skipping creation");
    }

    git(["add", "."], "Stage files");

    // git output goes straight to the terminal (stdio: "inherit"), so the old
    // "nothing to commit" text check never saw it; ask git directly instead.
    if (hasStagedChanges()) {
      git(["commit", "-m", "initial commit"], "Create initial commit");
    } else {
      console.log("✓ Nothing to commit, continuing");
    }

    git(["branch", "-M", "main"], "Set default branch to main");
    git(["push", "-u", "origin", "main"], "Push main branch to origin");
    console.log("\nGit setup completed successfully.");
  } catch (error) {
    console.error("\nGit setup failed.");
    console.error(error.message || error);
    process.exit(1);
  }
}

main();
