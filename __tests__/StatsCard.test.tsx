import { render, screen } from "@testing-library/react";
import StatsCard from "@/components/StatsCard";

describe("StatsCard", () => {
  it("renders label and value", () => {
    render(<StatsCard label="Total Entries" value={10} />);
    expect(screen.getByText("Total Entries")).toBeInTheDocument();
    expect(screen.getByText("10")).toBeInTheDocument();
  });

  it("renders sub text when provided", () => {
    render(<StatsCard label="Hours" value="40h" sub="This week" />);
    expect(screen.getByText("This week")).toBeInTheDocument();
  });

  it("does not render sub text when not provided", () => {
    const { container } = render(<StatsCard label="Hours" value="40h" />);
    const ps = container.querySelectorAll("p");
    expect(ps).toHaveLength(2); // label + value only
  });
});
