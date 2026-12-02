frappe.ui.form.on("Material Request", { // {} a ne pas oublier 
    refresh : function(frm) { // : et pas = 
        afficher_boutons(frm)
    } , 

    material_request_type : function(frm) {
        afficher_bouton(frm)
    }

} ) ; // ; a la fin 

 function afficher_boutons (frm) { // oublie de fonction 
    if(frm.doc.material_request_type == Purchase){ // frm.doc.material_request_type et pas material_request_type
        frm.add_custom_buttom("Create Purchase Order", () =>{
            frappe.new_doc("Puchase order" , { // frappe.new_doc et pas frm.new_doc
                "items" : frm.doc.items // : et pas = 
            });// ferme la ) ici et pas oublie ; 
        }); // oublie ; 
    }

    else (
        remove.custom_buttom("Create Purchase Order")
    )

    if(frm.doc.material_request_type == "Material Transfer"){
        frm.add_custom_buttom("Delivery Note",() => {
            frappe.call({
                method :"study.templates.test.function_materiel_req" , // oublie , 
                args : {
                    items : frm.doc.items 
                } , // oublie , 
                callback : 
                    function(r){
                        frappe.model.sync(r.message); // pas  frm.modal.sync("")
                        frappe.set_route ("Form","Delivery Note" , r.message.name)
                    }

                
            }) ; // oublie ; 
        });
        

    }
}

