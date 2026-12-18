# All Work - WYRD

## Understanding the existing screen

The current screen displays 50 jobs across 5 clients. Most of the information I would need is already available, but I found myself going through individual rows to figure out which tasks needed attention.

## Initial observations

- All tasks have almost the same visual weight.
- Blocked, In Progress and Client Review share similar colours and icons.
- Overdue dates are highlighted, but I still have to calculate how late a task is.
- Priority is mentioned but has little influence on the visual hierarchy.
- Completed tasks appear alongside tasks that require attention.
- There is scope to improve the existing client-wise navigation.
- There is no way to search, sort or combine multiple filters.

## Three questions at 10 AM

1. What needs my immediate attention?
2. What needs to be completed today?
3. What should I prepare for next?

## My approach

I would start by introducing quick filters for Overdue, Blocked, Due Today and Upcoming tasks. Each filter would display the corresponding task count, giving users an overview before they even interact with the list.

I would also retain the existing client navigation and make it functional, allowing users to view the same information for a particular client.

Additional filters would include priority, status, brand, owner and work type, along with a search option for job IDs and titles.

I prefer keeping all the existing task information visible. Grouping related fields such as job ID and title, or client and brand, would help reduce the horizontal space occupied by the table without introducing additional clicks.

## An edge case I noticed

While going through the dataset, I came across WRD-128, which is both blocked and four days overdue.

I initially considered grouping blocked and overdue tasks under a single section called 'Requires Attention'. However, a task can be blocked even when its deadline is several days away.

Overdue depends on the deadline, whereas Blocked depends on the current status of a task.

I would handle these conditions independently, allowing a task to appear under both filters while displaying both indicators within the same row.

## Implementation considerations

- Use the date provided in the dataset for deadline calculations.
- Calculate task counts dynamically from the filtered data.
- Exclude completed tasks from overdue calculations.
- Maintain consistent visual hierarchy across light and dark themes.
- Ensure all task information remains accessible on smaller screens.
- Handle empty datasets and empty filter results separately.
- Test the layout and filtering behaviour with 250 tasks.
