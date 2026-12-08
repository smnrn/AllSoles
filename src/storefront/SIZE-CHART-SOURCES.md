# Size chart reference data

The static chart values were transposed from Nike Philippines' published guides:

- Men: https://www.nike.com/ph/size-fit/mens-footwear
- Women: https://www.nike.com/ph/size-fit/womens-footwear
- Kids, including separate older/younger tables:
  https://www.nike.com/ph/size-fit/kids-footwear

`size-chart-data.json` retains the published US, paired-US, UK, EU, CM/JP label
and inch foot-length values. `footCm` converts the published foot length from
inches to centimetres and rounds to one decimal; it is deliberately separate
from the CM/JP shoe-label field. Missing measurements remain null, never zero.

Charts for non-Nike catalog entries are explicitly presented as general
references, not official brand-specific conversions or fit guarantees.
Manufacturer fit guidance should take precedence.

`size-charts.ts` scopes the displayed chart to a product's gender and collection
context. Children never receive adult charts. Paired adult unisex sizes retain
their published W/M conversion, but only the selected audience's US column is
displayed. Product charts are restricted to that pair's existing picker labels;
these labels do not indicate current stock availability.
