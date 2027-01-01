# Join prerequisites

Discard redundant ancestors from the candidate tips.
Linearize incomparable prerequisites in stable
topological order within the joining group, keeping unrelated work separate.
Record added stack edges separately from product dependencies.
If an added edge alone blocks independent work, defer stacking until the join
is ready. If D requires B and C above A, build A → B → C → D.
If C already exists above A, replay only C onto B.
