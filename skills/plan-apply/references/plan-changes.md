# Plan changes during apply

The main-branch plan is frozen; amend it on this branch.

- Edit sections with `change-axi write|append`:
  `printf '<text>' | change-axi write|append <slug> <proposal|step-id> --section "<name>"`
  Only slug and doc are positional; the section is `--section`, never a third positional. Body: stdin, `--body "..."` or `--body-file <path>`.
- Add steps with `change-axi step add`, change order or graph with `change-axi dep` (it reverts cycles), and edit plan text with `change-axi write`.
- Re-run `change-axi check <slug> --waves`.
- Commit the plan change on its own with `change-axi commit-plan <slug> --reason "<why>"` (message `docs(plan): <why>` plus the `Change` trailer); if it is not available, use `git commit -m "docs(plan): <why>" -m "Change: <slug>"`.
- Tell the other agent if it affects their task.
