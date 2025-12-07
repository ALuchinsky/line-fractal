#
# This is a Shiny web application. You can run the application by clicking
# the 'Run App' button above.
#
# Find out more about building applications with Shiny here:
#
#    https://shiny.posit.co/
#

source("./line_fractal_functions.R")
reset_data()


library(shiny)

# Define UI for application that draws a histogram
ui <- fluidPage(

    # Application title
    titlePanel("Old Faithful Geyser Data"),

    # Sidebar with a slider input for number of bins 
    sidebarLayout(
        sidebarPanel(
            actionButton(inputId="step_btn", label="Step"),
            # reset button
            actionButton(inputId="reset_btn", label="Reset"),
            # aangle slider
            sliderInput("angle_slider",
                        "Angle (degrees):",
                        min = 0, max = 180, step = 15,
                        value = 30
            )
        ),

        # Show a plot of the generated distribution
        mainPanel(
           plotOutput("distPlot")
        )
    )
)

# Define server logic required to draw a histogram
server <- function(input, output) {
    # plot will be updated on each trigger change
    update_trigger <- reactiveValues(val=0)
  
    output$distPlot <- renderPlot({
        # generate bins based on input$bins from ui.R
      trigger_val <- update_trigger$val
      plot_all_ggplot(min_color = "blue", max_color = "red")
      # plot_all_ggplot(min_color = "blue", max_color = "red");
    })
    
    observeEvent(input$step_btn, {
      # browser();
      cat("step\n")
      update_trigger$val <- update_trigger$val + 1
      step_simulation(phi = pi*input$angle_slider/180, debug = FALSE, deleted_window = 100, color_factor = 0.5)
      cat("[active lines:", nrow(active_lines), " deleted lines:", nrow(deleted_lines), "]\n")
    })
    
    observeEvent(input$angle_slider, {
      cat("angle changed to", input$angle_slider, "\n")
      update_trigger$val <- update_trigger$val + 1
    })
    
    observeEvent(input$reset_btn, {
      cat("reset\n")
      reset_data()
      update_trigger$val <- update_trigger$val + 1
    })
}

# Run the application 
shinyApp(ui = ui, server = server)
