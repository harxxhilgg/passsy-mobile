package expo.modules.satinui

import android.content.Context
import android.view.ViewGroup
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.platform.ComposeView
import androidx.compose.ui.platform.ViewCompositionStrategy
import androidx.lifecycle.LifecycleOwner
import androidx.lifecycle.setViewTreeLifecycleOwner
import androidx.savedstate.SavedStateRegistryOwner
import androidx.savedstate.setViewTreeSavedStateRegistryOwner
import expo.modules.kotlin.AppContext
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import expo.modules.kotlin.viewevent.EventDispatcher
import expo.modules.kotlin.views.ExpoView

class VaultItemRecord : Record {
  @Field var id: String = ""
  @Field var site: String = ""
  @Field var subtitle: String = ""
  @Field var isPinned: Boolean = false
  @Field var isGroup: Boolean = false
  @Field var count: Int = 1
  @Field var faviconUrl: String? = null
}

data class VaultListState(
  val items: List<VaultItemRecord> = emptyList(),
  val isRefreshing: Boolean = false,
  val isDark: Boolean = true,
  val useDynamic: Boolean = false,
)

abstract class BaseComposeExpoView(
  context: Context,
  appContext: AppContext,
) : ExpoView(context, appContext) {
  override val shouldUseAndroidLayout = true

  private var needsLayoutOnAttach = false
  private var hasSetContent = false

  protected val composeView = ComposeView(context).apply {
    layoutParams = ViewGroup.LayoutParams(
      ViewGroup.LayoutParams.MATCH_PARENT,
      ViewGroup.LayoutParams.MATCH_PARENT,
    )
    setViewCompositionStrategy(ViewCompositionStrategy.DisposeOnViewTreeLifecycleDestroyed)
  }

  init {
    addView(composeView)
  }

  protected abstract fun bindContent()

  override fun onMeasure(widthMeasureSpec: Int, heightMeasureSpec: Int) {
    if (!isAttachedToWindow) {
      needsLayoutOnAttach = true
      setMeasuredDimension(
        MeasureSpec.getSize(widthMeasureSpec),
        MeasureSpec.getSize(heightMeasureSpec),
      )
      return
    }
    super.onMeasure(widthMeasureSpec, heightMeasureSpec)
  }

  override fun onLayout(changed: Boolean, left: Int, top: Int, right: Int, bottom: Int) {
    if (!isAttachedToWindow) return
    super.onLayout(changed, left, top, right, bottom)
    composeView.layout(0, 0, right - left, bottom - top)
  }

  override fun onAttachedToWindow() {
    super.onAttachedToWindow()
    if (!hasSetContent) {
      hasSetContent = true
      val activity = appContext.currentActivity
      if (activity is LifecycleOwner) composeView.setViewTreeLifecycleOwner(activity)
      if (activity is SavedStateRegistryOwner) composeView.setViewTreeSavedStateRegistryOwner(activity)
      bindContent()
    }
    if (needsLayoutOnAttach) {
      needsLayoutOnAttach = false
      post { requestLayout() }
    }
  }
}

class SatinDockedSearchBarView(
  context: Context,
  appContext: AppContext,
) : BaseComposeExpoView(context, appContext) {
  private val onQueryChange by EventDispatcher()

  var placeholder by mutableStateOf("Search records...")
  var isDark by mutableStateOf(true)
  var useDynamic by mutableStateOf(false)

  override fun bindContent() {
    composeView.setContent {
      SatinDockedSearchBarContent(
        placeholder = placeholder,
        isDark = isDark,
        useDynamic = useDynamic,
        onQueryChange = { query -> onQueryChange(mapOf("query" to query)) },
      )
    }
  }
}

class SatinButtonView(
  context: Context,
  appContext: AppContext,
) : BaseComposeExpoView(context, appContext) {
  private val onPress by EventDispatcher()

  var label by mutableStateOf("")
  var isDark by mutableStateOf(true)
  var useDynamic by mutableStateOf(false)
  var isDestructive by mutableStateOf(false)
  var isLoading by mutableStateOf(false)
  var disabled by mutableStateOf(false)

  override fun bindContent() {
    composeView.setContent {
      SatinButtonContent(
        label = label,
        isDark = isDark,
        useDynamic = useDynamic,
        isDestructive = isDestructive,
        isLoading = isLoading,
        disabled = disabled,
        onPress = { onPress(emptyMap()) },
      )
    }
  }
}

class SatinSwitchView(
  context: Context,
  appContext: AppContext,
) : BaseComposeExpoView(context, appContext) {
  private val onValueChange by EventDispatcher()

  var checked by mutableStateOf(false)
  var disabled by mutableStateOf(false)
  var isDark by mutableStateOf(true)
  var useDynamic by mutableStateOf(false)

  override fun bindContent() {
    composeView.setContent {
      SatinSwitchContent(
        checked = checked,
        disabled = disabled,
        isDark = isDark,
        useDynamic = useDynamic,
        onToggle = { next -> onValueChange(mapOf("value" to next)) },
      )
    }
  }
}

class VaultListView(
  context: Context,
  appContext: AppContext,
) : BaseComposeExpoView(context, appContext) {
  private val onRefresh by EventDispatcher()
  private val onPressRecord by EventDispatcher()
  private val onPressGroup by EventDispatcher()
  private val onTogglePin by EventDispatcher()
  private val onEdit by EventDispatcher()
  private val onDelete by EventDispatcher()

  var state by mutableStateOf(VaultListState())

  override fun bindContent() {
    composeView.setContent {
      VaultListContent(
        state = state,
        onRefresh = { onRefresh(emptyMap()) },
        onPressRecord = { id -> onPressRecord(mapOf("id" to id)) },
        onPressGroup = { key -> onPressGroup(mapOf("key" to key)) },
        onTogglePin = { id -> onTogglePin(mapOf("id" to id)) },
        onEdit = { id -> onEdit(mapOf("id" to id)) },
        onDelete = { id -> onDelete(mapOf("id" to id)) },
      )
    }
  }
}

class SatinUiModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("SatinUi")

    View(SatinDockedSearchBarView::class) {
      Events("onQueryChange")
      Prop("placeholder") { view: SatinDockedSearchBarView, value: String -> view.placeholder = value }
      Prop("isDark") { view: SatinDockedSearchBarView, value: Boolean -> view.isDark = value }
      Prop("useDynamic") { view: SatinDockedSearchBarView, value: Boolean -> view.useDynamic = value }
    }

    View(SatinButtonView::class) {
      Events("onPress")
      Prop("label") { view: SatinButtonView, value: String -> view.label = value }
      Prop("isDark") { view: SatinButtonView, value: Boolean -> view.isDark = value }
      Prop("useDynamic") { view: SatinButtonView, value: Boolean -> view.useDynamic = value }
      Prop("isDestructive") { view: SatinButtonView, value: Boolean -> view.isDestructive = value }
      Prop("isLoading") { view: SatinButtonView, value: Boolean -> view.isLoading = value }
      Prop("disabled") { view: SatinButtonView, value: Boolean -> view.disabled = value }
    }

    View(SatinSwitchView::class) {
      Events("onValueChange")
      Prop("checked") { view: SatinSwitchView, value: Boolean -> view.checked = value }
      Prop("disabled") { view: SatinSwitchView, value: Boolean -> view.disabled = value }
      Prop("isDark") { view: SatinSwitchView, value: Boolean -> view.isDark = value }
      Prop("useDynamic") { view: SatinSwitchView, value: Boolean -> view.useDynamic = value }
    }

    View(VaultListView::class) {
      Events("onRefresh", "onPressRecord", "onPressGroup", "onTogglePin", "onEdit", "onDelete")
      Prop("items") { view: VaultListView, items: List<VaultItemRecord> ->
        view.state = view.state.copy(items = items)
      }
      Prop("isRefreshing") { view: VaultListView, value: Boolean ->
        view.state = view.state.copy(isRefreshing = value)
      }
      Prop("isDark") { view: VaultListView, value: Boolean ->
        view.state = view.state.copy(isDark = value)
      }
      Prop("useDynamic") { view: VaultListView, value: Boolean ->
        view.state = view.state.copy(useDynamic = value)
      }
    }
  }
}
