import { useState, useRef } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Upload,
  Search,
  MoreVertical,
  Trash2,
  ArrowLeft,
  Plus,
  Loader2,
  FileSpreadsheet,
  Edit,
  AlertCircle,
  Download
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { API_BASE_URL } from "@/config/api";
import { fetchWithAuth } from "@/lib/api-utils";
import { Textarea } from "@/components/ui/textarea";

// Interfaces
interface ContactList {
  id: string;
  name: string;
  user_id: string;
  created_at: string;
  contact_count?: number;
}

interface ContactListsResponse {
  items: ContactList[];
}

interface Contact {
  id: string;
  list_id: string;
  name: string;
  phone: string;
  email: string;
  company: string;
  tags: string[];
  custom_fields: Record<string, string>;
  created_at: string;
}

interface ContactsResponse {
  items: Contact[];
}

export default function Contacts() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // View state
  const [viewMode, setViewMode] = useState<"lists" | "contacts">("lists");
  const [selectedListId, setSelectedListId] = useState<string | null>(null);
  const [selectedListName, setSelectedListName] = useState<string | null>(null);

  // Modal states
  const [isCreateListModalOpen, setIsCreateListModalOpen] = useState(false);
  const [isEditListModalOpen, setIsEditListModalOpen] = useState(false);
  const [isCreateContactModalOpen, setIsCreateContactModalOpen] = useState(false);
  const [isEditContactModalOpen, setIsEditContactModalOpen] = useState(false);
  const [isDeleteListModalOpen, setIsDeleteListModalOpen] = useState(false);
  const [isDeleteContactModalOpen, setIsDeleteContactModalOpen] = useState(false);

  // Form states for lists
  const [listName, setListName] = useState("");
  const [editingListId, setEditingListId] = useState<string | null>(null);
  const [deletingListId, setDeletingListId] = useState<string | null>(null);
  const [deletingListName, setDeletingListName] = useState("");

  // Form states for contacts
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactCompany, setContactCompany] = useState("");
  const [contactTags, setContactTags] = useState("");
  const [contactAge, setContactAge] = useState("");
  const [contactCity, setContactCity] = useState("");
  const [editingContactId, setEditingContactId] = useState<string | null>(null);
  const [deletingContactId, setDeletingContactId] = useState<string | null>(null);
  const [deletingContactName, setDeletingContactName] = useState("");

  // Search
  const [searchQuery, setSearchQuery] = useState("");

  // Fetch contact lists
  const { data: listsData, isLoading: isLoadingLists } = useQuery<ContactList[]>({
    queryKey: [`/api/users/${user?.user?.id}/contact-lists`],
    queryFn: async () => {
      const response = await fetchWithAuth(`${API_BASE_URL}/api/users/${user?.user?.id}/contact-lists`);
      if (!response.ok) throw new Error('Failed to fetch contact lists');
      return response.json();
    },
    enabled: !!(user?.user?.id) && viewMode === "lists",
  });

  // Fetch contacts for selected list
  const { data: contactsResponse, isLoading: isLoadingContacts } = useQuery<ContactsResponse>({
    queryKey: [`/api/contact-lists/${selectedListId}/contacts`],
    queryFn: async () => {
      const response = await fetchWithAuth(`${API_BASE_URL}/api/contact-lists/${selectedListId}/contacts`);
      if (!response.ok) throw new Error('Failed to fetch contacts');
      return response.json();
    },
    enabled: !!(selectedListId) && viewMode === "contacts",
  });

  // Create list mutation
  const createListMutation = useMutation({
    mutationFn: async (data: { user_id: string; name: string }) => {
      const response = await fetchWithAuth(`${API_BASE_URL}/api/contact-lists`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to create list');
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Contact list created successfully" });
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.user?.id}/contact-lists`] });
      setIsCreateListModalOpen(false);
      setListName("");
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  // Update list mutation
  const updateListMutation = useMutation({
    mutationFn: async (data: { listId: string; name: string }) => {
      const response = await fetchWithAuth(`${API_BASE_URL}/api/contact-lists/${data.listId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: data.name }),
      });
      if (!response.ok) throw new Error('Failed to update list');
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Contact list updated successfully" });
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.user?.id}/contact-lists`] });
      setIsEditListModalOpen(false);
      setListName("");
      setEditingListId(null);
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  // Delete list mutation
  const deleteListMutation = useMutation({
    mutationFn: async (listId: string) => {
      const response = await fetchWithAuth(`${API_BASE_URL}/api/contact-lists/${listId}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to delete list');
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Contact list deleted successfully" });
      queryClient.invalidateQueries({ queryKey: [`/api/users/${user?.user?.id}/contact-lists`] });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  // Create contact mutation
  const createContactMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetchWithAuth(`${API_BASE_URL}/api/contacts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to create contact');
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Contact created successfully" });
      queryClient.invalidateQueries({ queryKey: [`/api/contact-lists/${selectedListId}/contacts`] });
      setIsCreateContactModalOpen(false);
      resetContactForm();
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  // Update contact mutation
  const updateContactMutation = useMutation({
    mutationFn: async (data: { contactId: string; payload: any }) => {
      const response = await fetchWithAuth(`${API_BASE_URL}/api/contacts/${data.contactId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data.payload),
      });
      if (!response.ok) throw new Error('Failed to update contact');
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Contact updated successfully" });
      queryClient.invalidateQueries({ queryKey: [`/api/contact-lists/${selectedListId}/contacts`] });
      setIsEditContactModalOpen(false);
      resetContactForm();
      setEditingContactId(null);
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  // Delete contact mutation
  const deleteContactMutation = useMutation({
    mutationFn: async (contactId: string) => {
      const response = await fetchWithAuth(`${API_BASE_URL}/api/contacts/${contactId}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to delete contact');
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Contact deleted successfully" });
      queryClient.invalidateQueries({ queryKey: [`/api/contact-lists/${selectedListId}/contacts`] });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  // Upload CSV mutation
  const uploadCSVMutation = useMutation({
    mutationFn: async (data: { list_id: string; file: File }) => {
      const formData = new FormData();
      formData.append('list_id', data.list_id);
      formData.append('file', data.file);

      const response = await fetchWithAuth(`${API_BASE_URL}/api/contacts/upload`, {
        method: 'POST',
        body: formData,
      });
      if (!response.ok) throw new Error('Failed to upload CSV');
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Contacts uploaded successfully" });
      queryClient.invalidateQueries({ queryKey: [`/api/contact-lists/${selectedListId}/contacts`] });
      if (fileInputRef.current) fileInputRef.current.value = '';
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  // Handlers
  const handleListClick = (list: ContactList) => {
    setSelectedListId(list.id);
    setSelectedListName(list.name);
    setViewMode("contacts");
  };

  const handleBackToLists = () => {
    setViewMode("lists");
    setSelectedListId(null);
    setSelectedListName(null);
  };

  const handleEditList = (list: ContactList) => {
    setEditingListId(list.id);
    setListName(list.name);
    setIsEditListModalOpen(true);
  };

  const handleEditContact = (contact: Contact) => {
    setEditingContactId(contact.id);
    setContactName(contact.name);
    setContactPhone(contact.phone);
    setContactEmail(contact.email);
    setContactCompany(contact.company);
    setContactTags(contact.tags.join(", "));
    setContactAge(contact.custom_fields?.age || "");
    setContactCity(contact.custom_fields?.city || "");
    setIsEditContactModalOpen(true);
  };

  const handleDeleteList = (listId: string, listName: string) => {
    setDeletingListId(listId);
    setDeletingListName(listName);
    setIsDeleteListModalOpen(true);
  };

  const handleDeleteContact = (contactId: string, contactName: string) => {
    setDeletingContactId(contactId);
    setDeletingContactName(contactName);
    setIsDeleteContactModalOpen(true);
  };

  const resetContactForm = () => {
    setContactName("");
    setContactPhone("");
    setContactEmail("");
    setContactCompany("");
    setContactTags("");
    setContactAge("");
    setContactCity("");
  };

  const handleCreateContact = () => {
    const tagsArray = contactTags.split(',').map(t => t.trim()).filter(t => t);
    const customFields: Record<string, string> = {};
    if (contactAge) customFields.age = contactAge;
    if (contactCity) customFields.city = contactCity;

    createContactMutation.mutate({
      list_id: selectedListId,
      name: contactName,
      phone: contactPhone,
      email: contactEmail,
      company: contactCompany,
      tags: tagsArray,
      custom_fields: customFields,
    });
  };

  const handleUpdateContact = () => {
    const tagsArray = contactTags.split(',').map(t => t.trim()).filter(t => t);
    const customFields: Record<string, string> = {};
    if (contactAge) customFields.age = contactAge;
    if (contactCity) customFields.city = contactCity;

    updateContactMutation.mutate({
      contactId: editingContactId!,
      payload: {
        name: contactName,
        phone: contactPhone,
        email: contactEmail,
        company: contactCompany,
        tags: tagsArray,
        custom_fields: customFields,
      },
    });
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && selectedListId) {
      if (!file.name.endsWith('.csv')) {
        toast({ title: "Error", description: "Please select a CSV file", variant: "destructive" });
        return;
      }
      uploadCSVMutation.mutate({ list_id: selectedListId, file });
    }
  };

  const handleExportCSV = () => {
    const contacts = contactsResponse?.items || [];

    if (contacts.length === 0) {
      // Export sample CSV
      const sampleCSV = "name,phone,email,company,tags,age,city\nAlex Brady,+12341231234,alex.brady@gmail.com,Tech Solutions,lead,28,new york";
      const blob = new Blob([sampleCSV], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'alexor_contacts_sample.csv';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      return;
    }

    // Export actual contacts
    const csvRows = ['name,phone,email,company,tags,age,city'];

    contacts.forEach(contact => {
      const age = contact.custom_fields?.age || '';
      const city = contact.custom_fields?.city || '';
      const tags = contact.tags.join(',');

      csvRows.push(
        `${contact.name},${contact.phone},${contact.email},${contact.company},${tags},${age},${city}`
      );
    });

    const csvContent = csvRows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `alexor_${selectedListName?.replace(/\s+/g, '_')}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);

    toast({
      title: "Success",
      description: "Contacts exported successfully"
    });
  };

  const contactsData = contactsResponse?.items || [];

  const filteredLists = (listsData || []).filter(list =>
    list.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredContacts = contactsData.filter(contact =>
    contact.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    contact.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    contact.phone.includes(searchQuery)
  ).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  // Lists View
  if (viewMode === "lists") {
    return (
      <div className="space-y-6 animate-in fade-in duration-500">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Contact Lists</h1>
            <p className="text-muted-foreground">Manage your contact lists for campaigns.</p>
          </div>
          <Button onClick={() => setIsCreateListModalOpen(true)}>
            <Plus className="mr-2 h-4 w-4" /> Create List
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search lists..."
              className="pl-8"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="rounded-md border bg-card">
          {isLoadingLists ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>List Name</TableHead>
                  <TableHead>Created At</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredLists.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center py-8 text-muted-foreground">
                      No contact lists found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredLists.map((list) => (
                    <TableRow
                      key={list.id}
                      className="cursor-pointer hover:bg-muted/50"
                      onClick={() => handleListClick(list)}
                    >
                      <TableCell className="font-medium">{list.name}</TableCell>
                      <TableCell>{new Date(list.created_at).toLocaleDateString()}</TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                            <Button variant="ghost" size="icon">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleEditList(list); }}>
                              <Edit className="mr-2 h-4 w-4" /> Update
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="text-destructive"
                              onClick={(e) => { e.stopPropagation(); handleDeleteList(list.id, list.name); }}
                            >
                              <Trash2 className="mr-2 h-4 w-4" /> Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </div>

        {/* Create List Modal */}
        <Dialog open={isCreateListModalOpen} onOpenChange={setIsCreateListModalOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Contact List</DialogTitle>
              <DialogDescription>Enter a name for your new contact list.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="list-name">List Name *</Label>
                <Input
                  id="list-name"
                  placeholder="e.g., Leads Batch A"
                  value={listName}
                  onChange={(e) => setListName(e.target.value)}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreateListModalOpen(false)}>Cancel</Button>
              <Button
                onClick={() => createListMutation.mutate({ user_id: user?.user?.id || "", name: listName })}
                disabled={!listName.trim() || createListMutation.isPending}
              >
                {createListMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Create List
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Edit List Modal */}
        <Dialog open={isEditListModalOpen} onOpenChange={setIsEditListModalOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Update Contact List</DialogTitle>
              <DialogDescription>Update the name of your contact list.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="edit-list-name">List Name *</Label>
                <Input
                  id="edit-list-name"
                  placeholder="e.g., Leads Batch A"
                  value={listName}
                  onChange={(e) => setListName(e.target.value)}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsEditListModalOpen(false)}>Cancel</Button>
              <Button
                onClick={() => updateListMutation.mutate({ listId: editingListId!, name: listName })}
                disabled={!listName.trim() || updateListMutation.isPending}
              >
                {updateListMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Update List
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete List Confirmation Modal */}
        <Dialog open={isDeleteListModalOpen} onOpenChange={setIsDeleteListModalOpen}>
          <DialogContent className="sm:max-w-[400px]">
            <DialogHeader>
              <DialogTitle>Delete Contact List</DialogTitle>
              <DialogDescription>
                Are you sure you want to delete "{deletingListName}"? This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDeleteListModalOpen(false)}>Cancel</Button>
              <Button
                variant="destructive"
                onClick={() => {
                  if (deletingListId) {
                    deleteListMutation.mutate(deletingListId);
                    setIsDeleteListModalOpen(false);
                    setDeletingListId(null);
                    setDeletingListName("");
                  }
                }}
                disabled={deleteListMutation.isPending}
              >
                {deleteListMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Delete List
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  // Contacts View
  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center gap-4">
        <Button variant="outline" onClick={handleBackToLists}>
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Lists
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">{selectedListName}</h1>
          <p className="text-muted-foreground">Manage contacts in this list.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
            <Upload className="mr-2 h-4 w-4" /> Select File
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            className="hidden"
            onChange={handleFileUpload}
          />
          <Button onClick={() => setIsCreateContactModalOpen(true)}>
            <Plus className="mr-2 h-4 w-4" /> Create Lead
          </Button>
          <Button variant="outline" onClick={handleExportCSV}>
            <Download className="mr-2 h-4 w-4" /> {contactsData.length === 0 ? 'Export Sample CSV' : 'Export Leads'}
          </Button>
        </div>
      </div>

      {/* CSV Upload Info */}
      <Card className="border-dashed border-2 bg-muted/20">
        <CardContent className="flex flex-col items-center justify-center py-6 space-y-2 text-center">
          <FileSpreadsheet className="h-8 w-8 text-primary" />
          <div>
            <h3 className="text-sm font-semibold">CSV Format Example</h3>
            <p className="text-xs text-muted-foreground mt-1">
              name,phone,email,company,tags,age,city
            </p>
            <p className="text-xs text-muted-foreground">
              John Doe,+12345678901,john@example.com,Acme Corp,"lead,premium",30,New York
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search contacts..."
            className="pl-8"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="rounded-md border bg-card">
        {isLoadingContacts ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Company</TableHead>
                <TableHead>Tags</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredContacts.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    No contacts found
                  </TableCell>
                </TableRow>
              ) : (
                filteredContacts.map((contact) => (
                  <TableRow key={contact.id}>
                    <TableCell className="font-medium">{contact.name}</TableCell>
                    <TableCell className="font-mono text-sm">{contact.phone}</TableCell>
                    <TableCell className="text-muted-foreground">{contact.email}</TableCell>
                    <TableCell className="text-muted-foreground">{contact.company}</TableCell>
                    <TableCell>
                      <div className="flex gap-1 flex-wrap">
                        {contact.tags.map(tag => (
                          <Badge key={tag} variant="outline" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleEditContact(contact)}>
                            <Edit className="mr-2 h-4 w-4" /> Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="text-destructive"
                            onClick={() => handleDeleteContact(contact.id, contact.name)}
                          >
                            <Trash2 className="mr-2 h-4 w-4" /> Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        )}
      </div>

      {/* Create Contact Modal */}
      <Dialog open={isCreateContactModalOpen} onOpenChange={setIsCreateContactModalOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Import Lead</DialogTitle>
            <DialogDescription>Add a new contact to this list.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="contact-name">Name *</Label>
                <Input id="contact-name" value={contactName} onChange={(e) => setContactName(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contact-phone">Phone *</Label>
                <Input id="contact-phone" placeholder="+12345678901" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="contact-email">Email *</Label>
                <Input id="contact-email" type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contact-company">Company</Label>
                <Input id="contact-company" value={contactCompany} onChange={(e) => setContactCompany(e.target.value)} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="contact-tags">Tags (comma-separated)</Label>
              <Input id="contact-tags" placeholder="lead, premium" value={contactTags} onChange={(e) => setContactTags(e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="contact-age">Age</Label>
                <Input id="contact-age" placeholder="30" value={contactAge} onChange={(e) => setContactAge(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contact-city">City</Label>
                <Input id="contact-city" placeholder="New York" value={contactCity} onChange={(e) => setContactCity(e.target.value)} />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setIsCreateContactModalOpen(false); resetContactForm(); }}>Cancel</Button>
            <Button onClick={handleCreateContact} disabled={createContactMutation.isPending}>
              {createContactMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Create Contact
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Contact Modal */}
      <Dialog open={isEditContactModalOpen} onOpenChange={setIsEditContactModalOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Contact</DialogTitle>
            <DialogDescription>Update contact information.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-contact-name">Name *</Label>
                <Input id="edit-contact-name" value={contactName} onChange={(e) => setContactName(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-contact-phone">Phone *</Label>
                <Input id="edit-contact-phone" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-contact-email">Email *</Label>
                <Input id="edit-contact-email" type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-contact-company">Company</Label>
                <Input id="edit-contact-company" value={contactCompany} onChange={(e) => setContactCompany(e.target.value)} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-contact-tags">Tags (comma-separated)</Label>
              <Input id="edit-contact-tags" value={contactTags} onChange={(e) => setContactTags(e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-contact-age">Age</Label>
                <Input id="edit-contact-age" value={contactAge} onChange={(e) => setContactAge(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-contact-city">City</Label>
                <Input id="edit-contact-city" value={contactCity} onChange={(e) => setContactCity(e.target.value)} />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setIsEditContactModalOpen(false); resetContactForm(); setEditingContactId(null); }}>Cancel</Button>
            <Button onClick={handleUpdateContact} disabled={updateContactMutation.isPending}>
              {updateContactMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Update Contact
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Contact Confirmation Modal */}
      <Dialog open={isDeleteContactModalOpen} onOpenChange={setIsDeleteContactModalOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Delete Contact</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{deletingContactName}"? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteContactModalOpen(false)}>Cancel</Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (deletingContactId) {
                  deleteContactMutation.mutate(deletingContactId);
                  setIsDeleteContactModalOpen(false);
                  setDeletingContactId(null);
                  setDeletingContactName("");
                }
              }}
              disabled={deleteContactMutation.isPending}
            >
              {deleteContactMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Delete Contact
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
