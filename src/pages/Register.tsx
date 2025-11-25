import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Link, useLocation } from "wouter";
import { Shield } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { z } from "zod";

// Define schema locally since @shared/schema doesn't exist in frontend
const registerFormSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"), // Changed to 8 to match backend
  confirmPassword: z.string().min(1, "Please confirm your password"),
  organization: z.string().optional(),
  country: z.string().optional(),
  language: z.string().default("English"),
  timezone: z.string().optional(),
  agreeToTerms: z.boolean(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
}).refine((data) => data.agreeToTerms, {
  message: "You must agree to the terms",
  path: ["agreeToTerms"],
});

type RegisterFormData = z.infer<typeof registerFormSchema>;

export default function Register() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const form = useForm<RegisterFormData>({
    resolver: zodResolver(registerFormSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      confirmPassword: "",
      organization: "",
      country: "",
      language: "English",
      timezone: "",
      agreeToTerms: false,
    },
  });

const registerMutation = useMutation({
  mutationFn: async (data: Omit<RegisterFormData, 'confirmPassword' | 'agreeToTerms'>) => {
    const response = await apiRequest("POST", "/api/auth/register", data);
    return response.json();
  },
  onSuccess: () => {
    toast({ title: "Account created successfully", description: "Welcome to LR Management!" });
    setLocation("/dashboard"); // Redirect to dashboard
  },
    onError: (error: any) => {
      toast({
        title: "Registration failed",
        description: error.message || "Please try again",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: RegisterFormData) => {
    const { confirmPassword, agreeToTerms, ...registerData } = data;
    registerMutation.mutate(registerData);
  };

  const handleGoogleSignup = () => {
    window.location.href = "/api/auth/google";
  };

  const selectContentClasses = `
    bg-[hsl(var(--background))]
    text-[hsl(var(--foreground))]
    border-[hsl(var(--border))]
    transition-colors
  `;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <Card className="w-full max-w-2xl">
          <CardHeader className="space-y-3">
            <div className="flex items-center justify-center w-12 h-12 bg-primary/10 rounded-md mx-auto">
              <Shield className="w-6 h-6 text-primary" />
            </div>
            <CardTitle className="text-2xl text-center">Create Free Account</CardTitle>
            <CardDescription className="text-center">
              Start managing your lorry receipts today
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            <Button variant="outline" className="w-full" onClick={handleGoogleSignup} data-testid="button-google-signup">
              Sign up with Google
            </Button>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-card px-2 text-muted-foreground">Or register with email</span>
              </div>
            </div>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                {/* NAME */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField control={form.control} name="firstName" render={({ field }) => (
                    <FormItem>
                      <FormLabel>First Name *</FormLabel>
                      <FormControl><Input {...field} data-testid="input-firstname" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="lastName" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Last Name *</FormLabel>
                      <FormControl><Input {...field} data-testid="input-lastname" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>

                {/* ORGANIZATION */}
                <FormField control={form.control} name="organization" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Organization</FormLabel>
                    <FormControl><Input {...field} data-testid="input-organization" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                {/* COUNTRY & LANGUAGE */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* COUNTRY */}
                  <FormField control={form.control} name="country" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Country</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                        <FormControl>
                          <SelectTrigger
                            data-testid="select-country"
                            className="bg-[hsl(var(--background))] border-[hsl(var(--input))]"
                          >
                            <SelectValue placeholder="Select country" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className={selectContentClasses}>
                          <SelectItem value="us" className="cursor-pointer">United States</SelectItem>
                          <SelectItem value="uk" className="cursor-pointer">United Kingdom</SelectItem>
                          <SelectItem value="ca" className="cursor-pointer">Canada</SelectItem>
                          <SelectItem value="au" className="cursor-pointer">Australia</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )} />

                  {/* LANGUAGE */}
                  <FormField control={form.control} name="language" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Language</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                        <FormControl>
                          <SelectTrigger
                            data-testid="select-language"
                            className="bg-[hsl(var(--background))] border-[hsl(var(--input))]"
                          >
                            <SelectValue placeholder="Select language" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className={selectContentClasses}>
                          <SelectItem value="English" className="cursor-pointer">English</SelectItem>
                          <SelectItem value="Spanish" className="cursor-pointer">Spanish</SelectItem>
                          <SelectItem value="French" className="cursor-pointer">French</SelectItem>
                          <SelectItem value="Portuguese" className="cursor-pointer">Portuguese</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>

                {/* TIMEZONE */}
                <FormField control={form.control} name="timezone" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Timezone</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                      <FormControl>
                        <SelectTrigger
                          data-testid="select-timezone"
                          className="bg-[hsl(var(--background))] border-[hsl(var(--input))]"
                        >
                          <SelectValue placeholder="Select timezone" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className={selectContentClasses}>
                        <SelectItem value="America/New_York" className="cursor-pointer">Eastern Time (ET)</SelectItem>
                        <SelectItem value="America/Chicago" className="cursor-pointer">Central Time (CT)</SelectItem>
                        <SelectItem value="America/Denver" className="cursor-pointer">Mountain Time (MT)</SelectItem>
                        <SelectItem value="America/Los_Angeles" className="cursor-pointer">Pacific Time (PT)</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />

                {/* EMAIL */}
                <FormField control={form.control} name="email" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email *</FormLabel>
                    <FormControl><Input type="email" {...field} data-testid="input-email" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                {/* PASSWORD */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField control={form.control} name="password" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Password *</FormLabel>
                      <FormControl><Input type="password" {...field} data-testid="input-password" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="confirmPassword" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Confirm Password *</FormLabel>
                      <FormControl><Input type="password" {...field} data-testid="input-confirm-password" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>

                {/* TERMS */}
                <FormField control={form.control} name="agreeToTerms" render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                    <FormControl>
                      <Checkbox checked={field.value} onCheckedChange={field.onChange} data-testid="checkbox-terms" />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel className="text-sm font-normal">
                        I agree to the{" "}
                        <Link href="/terms" className="text-primary hover:underline">Terms of Service</Link>{" "}
                        and{" "}
                        <Link href="/privacy" className="text-primary hover:underline">Privacy Policy</Link>
                      </FormLabel>
                      <FormMessage />
                    </div>
                  </FormItem>
                )} />

                {/* SUBMIT */}
                <Button type="submit" className="w-full" disabled={registerMutation.isPending} data-testid="button-register-submit">
                  {registerMutation.isPending ? "Creating Account..." : "Create Account"}
                </Button>
              </form>
            </Form>

            <div className="text-center text-sm">
              <span className="text-muted-foreground">Already have an account? </span>
              <Link href="/login" className="text-primary hover:underline" data-testid="link-login">Login</Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}