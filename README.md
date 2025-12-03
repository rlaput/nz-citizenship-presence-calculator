# New Zealand Citizenship Presence Calculator

This is a static web application that calculates the earliest date a user may be eligible to apply for New Zealand Citizenship by Grant, based on the physical presence requirements outlined in the Citizenship Act 1977.

It is an unofficial tool designed for guidance purposes only and does not provide legal advice.

## Features

- **Eligibility Calculation**: Automatically calculates the first possible date of eligibility by checking presence requirements against a rolling 5-year window.
- **Dynamic Inputs**: Users can enter their residency start date and add or remove an unlimited number of overseas travel periods.
- **Detailed Breakdown**: Provides a summary of the qualifying 5-year period, including total days present and a yearly breakdown of the 240-day requirement.
- **Client-Side Logic**: All calculations are performed in the user's browser using JavaScript. No data is ever sent to a server.
- **Data Persistence**: All entered dates and the last calculation result are automatically saved to the browser's LocalStorage, so your data persists between sessions.
- **Cache Busting**: The application automatically loads the latest version of the script to avoid caching issues.

## How to Use

1.  **Open the Web Page**: Access the `index.html` file in your browser or visit the deployed GitHub Pages site.
2.  **Enter Residency Date**: Input the date you were first granted a resident visa with indefinite returning conditions.
3.  **Add Absence Periods**: For any period you were traveling outside of New Zealand, click "Add Absence" and enter the start and end dates of your trip.
4.  **Calculate**: Click the "Calculate Eligibility" button to see the result.
5.  **Clear Data**: If you wish to start over, the "Clear All Data" button will reset the form and remove all data from LocalStorage.

## Technology Stack

-   **HTML5**: For the core structure of the application.
-   **CSS3**: Custom styling for a clean and modern interface.
-   **Bootstrap 5**: For responsive layout and UI components.
-   **jQuery**: For DOM manipulation and handling user events.
-   **LocalStorage**: For client-side data storage.

## Deployment

This application is a static site and can be hosted for free on services like GitHub Pages.

1.  Ensure all three files (`index.html`, `style.css`, `app.js`) are in your GitHub repository.
2.  Go to your repository's **Settings** > **Pages**.
3.  Select your main branch as the source and `/ (root)` as the folder.
4.  Save the changes. Your site will be deployed to `https://<your-username>.github.io/<your-repository-name>/`.

## Disclaimer

This tool is an unofficial calculator based on publicly available information from the New Zealand Citizenship Act 1977 and general government guidance. It may not reflect the most recent legal changes or individual circumstances. It does not provide legal advice. For official advice, consult the New Zealand Department of Internal Affairs (DIA), an immigration adviser, or a New Zealand lawyer.

## Legal Notice

This tool only performs calculations based on user-entered dates. It does not store personal information on any server and uses only browser LocalStorage. To the best of our understanding, creating and publishing this calculator is lawful under New Zealand law. The Citizenship Act 1977 does not restrict public computation or explanation of physical presence requirements. This tool must not be represented as an official government service or endorsed by the New Zealand Government.
