# All Work – Wyrd Media Labs

[View Live Website](https://wyrd-all-work.vercel.app/)
<br> <br> Frontend Developer Intern Assignment – Part 1

## Understanding the problem

The existing screen had 50 assignments across 5 clients. While going through the screen, I noticed that most of the information was already available, but it was difficult to understand what needed attention first.

Almost every assignment looked the same, regardless of its deadline, priority or status. Even completed assignments received similar attention as pending ones.

My idea was to make the existing screen easier to use while keeping all the required information available.

## Three questions at 10 AM

1. What requires my immediate attention?
2. What needs to be completed today?
3. What should I prepare for next?

## What I changed and why

### 1. Quick filters

I added six quick filters at the top of the table.

- All Work
- Overdue
- Blocked
- Due Today
- Upcoming
- Completed

Each filter displays the number of assignments under it. This helps users understand their workload without going through the entire table.

One thing I noticed while working with the data was that an assignment could be both blocked and overdue. For example, WRD-128 was blocked and already past its deadline.

I decided to show such assignments under both filters so they wouldn't be missed.

### 2. Search and additional filters

I added a search option to find assignments using their ID, title, client or brand.

I initially thought of creating separate views for different employees. However, the same screen could be used by someone managing an entire team or someone looking for their own work.

I decided to let users choose what they want to see through filters.

Users can filter assignments by priority, status, client, brand, owner, type and due date.

These filters are grouped inside a popup to keep the main screen clean.

### 3. Client and brand selection

While testing the filters, I realised that users could select a brand that did not belong to the selected client.

For example, selecting Sunrise Chai and Kestrel Motors together would return no results.

To avoid this, I made the client and brand options dependent on each other.

### 4. Table and navigation

I decided to keep all nine columns since each of them provides useful information about an assignment.

I also made the sidebar and table headings sticky so users don't have to scroll back to the top to check the column names or access navigation.

### 5. Mobile view

Displaying nine columns on a mobile screen would make the table difficult to read.

I changed the table into individual cards for smaller screens. Each card contains the same information as the desktop view without requiring users to expand it.

### 6. Pagination

With 250 assignments, scrolling through the entire list can take time.

I added pagination with options to display 25, 50 or 100 assignments per page. Search and filters still work across all assignments, regardless of the current page.

### 7. Colours and appearance

I used Wyrd's yellow as the accent colour and kept the rest of the interface simple.

The application supports both light and dark modes and remembers the user's preference.

## Testing different states

I tested the application with three different dataset sizes.

| State | Assignments |
| --- | --- |
| Normal | 50 |
| Empty | 0 |
| Overloaded | 250 |

For the empty state, I used an empty list of assignments. For the overloaded state, I repeated the original dataset five times with unique IDs.

The live website uses the original data provided in the starter repository.

## Technologies used

- HTML
- CSS
- JavaScript
- JSON
- GitHub Pages

I continued with the existing tech stack as it was sufficient for the changes I wanted to make.

## Use of AI

I used ChatGPT to brainstorm ideas for the redesign, explore how each assignment could be displayed on a mobile phone and understand how to handle the overloaded state. I also used it for preparing test data, debugging and helping me design and code a few components to save time.

<br>
<h2>Testing Different States</h2>
<h3>Normal State</h3>
<img width="1917" height="862" alt="image" src="https://github.com/user-attachments/assets/0ebdea2f-0d40-4c70-97e3-186c5eafa8d6" />
<br>
<h3>Overloaded State</h3>
<img width="1917" height="867" alt="image" src="https://github.com/user-attachments/assets/5772a439-a2a7-4bf6-afee-dcf7932fb006" />

<br>
<h3>Empty State</h3>
<img width="1917" height="870" alt="image" src="https://github.com/user-attachments/assets/74e35410-3f57-40d1-b06a-218d1e3c3a73" />

