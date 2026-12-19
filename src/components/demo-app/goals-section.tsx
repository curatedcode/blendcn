import { TargetIcon } from "lucide-react";

import { demoGoals } from "#/components/demo-app/demo-data";
import { Card, CardContent, CardHeader, CardTitle } from "#/components/ui/card";
import { Progress } from "#/components/ui/progress";

export function GoalsSection({ className }: { className?: string }) {
	return (
		<Card className={className}>
			<CardHeader>
				<CardTitle className="flex items-center gap-3">
					<TargetIcon className="size-5 text-primary" />
					<span>Goals</span>
				</CardTitle>
			</CardHeader>
			<CardContent className="space-y-4">
				{demoGoals.map((goal) => (
					<div
						key={goal.id}
						className="flex justify-between gap-3 md:items-center"
					>
						<div className="space-y-1">
							<span className="block text-sm leading-4 font-semibold md:text-base md:leading-normal">
								{goal.title}
							</span>
							<div className="flex items-center gap-1.5 text-xs text-muted-foreground *:leading-4 md:text-sm">
								<span>{goal.project.title}</span>
								<span>&bull;</span>
								<span>My Projects</span>
							</div>
						</div>
						<div className="flex h-fit items-center gap-3 md:w-40">
							<Progress
								value={goal.completion}
								className="hidden bg-muted md:block"
								// biome-ignore lint/suspicious/noExplicitAny: pass custom vars
								style={{ "--primary": goal.project.color } as any}
								aria-label={`Goal completion`}
							/>
							<span className="text-sm font-medium">{goal.completion}%</span>
						</div>
					</div>
				))}
			</CardContent>
		</Card>
	);
}
