# Flow of App Design  

# 0. Boilerplate: Agentic Coding Boilerplate - AI Assistant Guidelines
     npx create-agentic-app@latest . 

# 0.1 Next steps (from the scaffold): run DB with Docker !!!

    Update .env with your API keys and database credentials
    Start the database: docker compose up -d
    Run migrations: pnpm run db:migrate
    Start dev server: pnpm run dev           

# 1. Prepare PRD for our plan. Go to Claude Chat:

Hi Claude. Please, create a product requirements document for a web app that I'm trying to build? This is an income and expense tracker app for my business. So this is where I can upload all the expenses and income for my business along with any files like receipts and invoices. This app should also include any sort of dashboards and exporting functionality that I might need for accounting and tax purposes.

# 2. Output of this request -> PRD file : @BizTrack_PRD.docx

# 3. Get back to Claude Code CLI :  

   Hey Claude, reference to @BizTrack_PRD.docx
   Please use this PRD instead.
   Please adjust the PRD to fit our project tech stack.
   Please ask clarifying questions!


# 4. Srore ready implemenattion plan under .claude/plans/biztrack-implementation-plan.md  

# 5. Implementation step:  UI Fronend design - > In Claude Desktop App     

    Hey Claude,I need you to create UI design system for our app.
    I have attached some important context on what the app is about.
    Use your frontend-design skills to create something unique and modern.
    Replace the landing page of this boilerplate with a suitable landing page for our app.
    DO NOT implement any of the backend features yet, focus only on the home page and the design system.

# 6. Check Loop

/loop Hey Claude, I need you to review the UI in our application and ensure that the design system is being followed in the /docs/design-system. 
If something is not correct, then fix it yourself. It is important for the pages and components to have consistency. Run every 10 minutes 

# 7. Implementation main step:

G:\__VSCode\ai-biztrack-boilerblate\.claude\plans\biztrack-implementation-plan.md 
Hey Claude, please go ahead and implement this solution. Now I don't want you to do the work yourself. Instead, I want you to split up the work and kick off multiple background agents to implement the actual solution. 

# 8. AI Validation 

Hey Claude, I need you to test the application. Please go to the entire flow of creating a user and then adding income and expanding items. In other words, I want to test this app end to end.




 