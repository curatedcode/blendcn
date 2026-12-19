import { cn } from "cn";
import {
	BadgeCheckIcon,
	BellIcon,
	ChevronsUpDownIcon,
	CreditCardIcon,
	LogOutIcon,
	SparklesIcon,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "#/components/ui/avatar";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "#/components/ui/dropdown-menu";
import {
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
	useSidebar,
} from "#/components/ui/sidebar";

export function NavUser({
	user,
}: {
	user: {
		name: {
			firstName: string;
			lastName: string;
		};
		email: string;
		avatarUrl: string;
	};
}) {
	const { isMobile } = useSidebar();

	const userFirstNameFirstLetter = user.name.firstName.charAt(0) ?? null;
	const userLastNameFirstLetter = user.name.lastName.charAt(0) ?? null;
	const userFullName = `${user.name.firstName} ${user.name.lastName}`;

	return (
		<SidebarMenu>
			<SidebarMenuItem>
				<DropdownMenu>
					<DropdownMenuTrigger
						render={({ className, ...props }) => (
							<SidebarMenuButton
								size="lg"
								className={cn(
									className,
									"data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground",
								)}
								{...props}
							>
								<Avatar className="flex size-8 items-center justify-center rounded-lg bg-primary text-sm tracking-wider text-primary-foreground">
									<AvatarImage
										src={user.avatarUrl}
										alt={`${user.name.firstName} ${user.name.lastName}`}
									/>
									<AvatarFallback>
										{userFirstNameFirstLetter}
										{userLastNameFirstLetter}
									</AvatarFallback>
								</Avatar>
								<div className="grid flex-1 text-left text-sm leading-tight">
									<span className="truncate font-medium">{userFullName}</span>
									<span className="truncate text-xs">{user.email}</span>
								</div>
								<ChevronsUpDownIcon className="ml-auto size-4" />
							</SidebarMenuButton>
						)}
					/>
					<DropdownMenuContent
						className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
						side={isMobile ? "bottom" : "right"}
						align="end"
						sideOffset={4}
					>
						<DropdownMenuLabel className="p-0 font-normal">
							<div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
								<Avatar className="flex size-8 items-center justify-center rounded-lg bg-primary text-sm tracking-wider text-primary-foreground">
									<AvatarImage src={user.avatarUrl} />
									<AvatarFallback>
										{userFirstNameFirstLetter}
										{userLastNameFirstLetter}
									</AvatarFallback>
								</Avatar>
								<div className="grid flex-1 text-left text-sm leading-tight">
									<span className="truncate font-medium">{userFullName}</span>
									<span className="truncate text-xs">{user.email}</span>
								</div>
							</div>
						</DropdownMenuLabel>
						<DropdownMenuSeparator />
						<DropdownMenuGroup>
							<DropdownMenuItem>
								<SparklesIcon />
								Upgrade to Pro
							</DropdownMenuItem>
						</DropdownMenuGroup>
						<DropdownMenuSeparator />
						<DropdownMenuGroup>
							<DropdownMenuItem>
								<BadgeCheckIcon />
								Account
							</DropdownMenuItem>
							<DropdownMenuItem>
								<CreditCardIcon />
								Billing
							</DropdownMenuItem>
							<DropdownMenuItem>
								<BellIcon />
								Notifications
							</DropdownMenuItem>
						</DropdownMenuGroup>
						<DropdownMenuSeparator />
						<DropdownMenuItem>
							<LogOutIcon />
							Log out
						</DropdownMenuItem>
					</DropdownMenuContent>
				</DropdownMenu>
			</SidebarMenuItem>
		</SidebarMenu>
	);
}
