import { useGetSettings, useUpdateSettings } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormDescription } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useForm } from "react-hook-form";
import { useToast } from "@/hooks/use-toast";
import { useEffect } from "react";

export default function AdminSettings() {
  const { toast } = useToast();
  const { data: settings } = useGetSettings({ query: { enabled: true } });
  const updateMutation = useUpdateSettings();

  const form = useForm({
    defaultValues: {
      siteName: "",
      siteDescription: "",
      contactEmail: "",
      maintenanceMode: false,
      allowRegistration: true
    }
  });

  useEffect(() => {
    if (settings) {
      form.reset({
        siteName: settings.siteName,
        siteDescription: settings.siteDescription,
        contactEmail: settings.contactEmail,
        maintenanceMode: settings.maintenanceMode,
        allowRegistration: settings.allowRegistration
      });
    }
  }, [settings, form]);

  const onSubmit = (values: any) => {
    updateMutation.mutate({ data: values }, {
      onSuccess: () => {
        toast({ title: "Settings Updated", description: "Global settings have been saved successfully." });
      }
    });
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="text-3xl font-bold">Settings</h1>
      
      <Card className="bg-[#1a1a24] border-white/10">
        <CardHeader>
          <CardTitle>Global Settings</CardTitle>
          <CardDescription>Manage your platform's core configuration</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField control={form.control} name="siteName" render={({ field }) => (
                <FormItem><FormLabel>Site Name</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
              )} />
              <FormField control={form.control} name="siteDescription" render={({ field }) => (
                <FormItem><FormLabel>Description</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
              )} />
              <FormField control={form.control} name="contactEmail" render={({ field }) => (
                <FormItem><FormLabel>Contact Email</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
              )} />
              
              <div className="space-y-4 pt-4 border-t border-white/10">
                <FormField control={form.control} name="maintenanceMode" render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border border-white/10 p-4">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base">Maintenance Mode</FormLabel>
                      <FormDescription>Disable public access to the site</FormDescription>
                    </div>
                    <FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                  </FormItem>
                )} />
                <FormField control={form.control} name="allowRegistration" render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border border-white/10 p-4">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base">Allow Registration</FormLabel>
                      <FormDescription>Let new users sign up</FormDescription>
                    </div>
                    <FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                  </FormItem>
                )} />
              </div>
              
              <Button type="submit" className="bg-orange-500 text-white" disabled={updateMutation.isPending}>
                {updateMutation.isPending ? "Saving..." : "Save Settings"}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
